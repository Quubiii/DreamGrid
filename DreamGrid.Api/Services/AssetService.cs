using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Imaging;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;

namespace DreamGrid.Api.Services;

public sealed class AssetService
{
    private readonly IAssetRepository _repository;

    private readonly AssetStorage _storage;

    private readonly ImageProcessor _imageProcessor;

    private readonly ILogger<AssetService> _logger;

    public AssetService(
        IAssetRepository repository,
        AssetStorage storage,
        ImageProcessor imageProcessor,
        ILogger<AssetService> logger)
    {
        _repository = repository;
        _storage = storage;
        _imageProcessor = imageProcessor;
        _logger = logger;
    }

    public async Task<Asset> CreateAsync(
        string name,
        string originalFileName,
        AssetCategory category,
        Stream source,
        CancellationToken cancellationToken = default)
    {
        var id = Guid.NewGuid();

        var movedToLibrary = false;

        try
        {
            var fileSize =
                await _storage.WriteTemporaryOriginalAsync(
                    id,
                    source,
                    cancellationToken
                );

            var image = _imageProcessor.Process(
                _storage.GetTemporaryOriginalPath(id),
                _storage.GetTemporaryThumbnailPath(id),
                cancellationToken
            );

            var asset = new Asset(
                id,
                name,
                originalFileName,
                category,
                image.ContentType,
                image.Width,
                image.Height,
                fileSize,
                image.ThumbnailSize,
                DateTimeOffset.UtcNow
            );

            cancellationToken.ThrowIfCancellationRequested();

            _storage.MoveToLibrary(id);

            movedToLibrary = true;

            _repository.Add(asset);

            _logger.LogInformation(
                "Asset {AssetId} created. Total size: {TotalSize} bytes.",
                asset.Id,
                asset.TotalSize
            );

            return asset;
        }
        catch
        {
            if (movedToLibrary)
            {
                RecoverFailedCreation(id);
            }

            throw;
        }
        finally
        {
            try
            {
                _storage.DiscardTemporary(id);
            }
            catch (Exception exception)
            {
                _logger.LogError(
                    exception,
                    "Failed to discard temporary asset {AssetId}.",
                    id
                );
            }
        }
    }

    private void RecoverFailedCreation(Guid id)
    {
        try
        {
            // Do not remove files if metadata was committed.
            if (_repository.GetById(id) is not null)
            {
                return;
            }

            var directory = _storage.GetAssetDirectory(id);

            if (Directory.Exists(directory))
            {
                Directory.Delete(
                    directory,
                    recursive: true
                );
            }
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Failed to recover incomplete asset {AssetId}.",
                id
            );
        }
    }
    
    public Asset? UpdateMetadata(
        Guid id,
        string name,
        AssetCategory category)
    {
        var asset = _repository.GetById(id);

        if (asset is null)
        {
            return null;
        }

        asset.Rename(name);

        asset.ChangeCategory(category);

        if (!_repository.Update(asset))
        {
            return null;
        }

        _logger.LogInformation(
            "Metadata updated for asset {AssetId}.",
            asset.Id
        );

        return asset;
    }
}