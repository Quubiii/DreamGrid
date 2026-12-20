using DreamGrid.Api.Contracts.Assets;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;

namespace DreamGrid.Api.Services;

public sealed class AssetDeletionService
{
    public const int MaxBatchSize = 100;

    private readonly IAssetRepository _assetRepository;
    private readonly AssetDeletionRepository _deletionRepository;
    private readonly AssetStorage _storage;
    private readonly ILogger<AssetDeletionService> _logger;

    public AssetDeletionService(
        IAssetRepository assetRepository,
        AssetDeletionRepository deletionRepository,
        AssetStorage storage,
        ILogger<AssetDeletionService> logger)
    {
        _assetRepository = assetRepository;
        _deletionRepository = deletionRepository;
        _storage = storage;
        _logger = logger;
    }

    // Read operations

    public AssetUsageResponse GetUsage(Guid id)
    {
        var asset = _assetRepository.GetById(id);

        if (asset is null)
        {
            return new AssetUsageResponse(
                id,
                null,
                0,
                [],
                false,
                "AssetNotFound"
            );
        }

        var references = _deletionRepository.GetReferences(id);

        string? blockedReason = null;

        if (references.Count > 0)
        {
            blockedReason = "AssetInUse";
        }
        else
        {
            try
            {
                var files = InspectFiles(id);

                if (files is null ||
                    files.Length != 2 ||
                    !files.Any(file =>
                        file.Name == "original" &&
                        file.Length == asset.FileSize) ||
                    !files.Any(file =>
                        file.Name == "thumbnail.png" &&
                        file.Length == asset.ThumbnailSize))
                {
                    blockedReason = "StorageInconsistent";
                }
            }
            catch (Exception exception)
                when (exception is IOException or
                      UnauthorizedAccessException)
            {
                blockedReason = "StorageInconsistent";

                _logger.LogWarning(
                    exception,
                    "Unable to validate asset {AssetId}.",
                    id
                );
            }
        }

        return new AssetUsageResponse(
            asset.Id,
            asset.Name,
            asset.TotalSize,
            references,
            blockedReason is null,
            blockedReason
        );
    }

    public AssetDeletionPreview Preview(
        IReadOnlyList<Guid> ids)
    {
        ValidateIds(ids);

        return new AssetDeletionPreview(
            ids.Select(GetUsage).ToArray()
        );
    }

    // Write operations

    public AssetDeletionResponse Delete(
        IReadOnlyList<Guid> ids)
    {
        var preview = Preview(ids);

        if (!preview.CanDelete)
        {
            return new AssetDeletionResponse(
                preview,
                false,
                []
            );
        }

        if (!_deletionRepository.Schedule(ids))
        {
            return new AssetDeletionResponse(
                Preview(ids),
                false,
                []
            );
        }

        var pendingIds = new List<Guid>();

        foreach (var id in ids)
        {
            if (!TryCompleteDeletion(id))
            {
                pendingIds.Add(id);
            }
        }

        return new AssetDeletionResponse(
            preview,
            true,
            pendingIds
        );
    }

    // Recovery operations

    public void RecoverPendingDeletions()
    {
        try
        {
            var ids = _deletionRepository.GetPendingIds();

            foreach (var id in ids)
            {
                TryCompleteDeletion(id);
            }
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Pending asset deletion recovery failed."
            );
        }
    }

    private bool TryCompleteDeletion(Guid id)
    {
        try
        {
            if (_assetRepository.GetById(id) is not null)
            {
                throw new IOException(
                    "Cannot delete files of a registered asset."
                );
            }

            var files = InspectFiles(id);

            if (files is not null)
            {
                foreach (var file in files)
                {
                    file.Delete();
                }

                Directory.Delete(
                    _storage.GetAssetDirectory(id),
                    recursive: false
                );
            }

            _deletionRepository.Complete(id);

            _logger.LogInformation(
                "Asset {AssetId} permanently deleted.",
                id
            );

            return true;
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Asset {AssetId} deletion remains pending.",
                id
            );

            return false;
        }
    }

    // Helper methods

    private FileInfo[]? InspectFiles(Guid id)
    {
        EnsureSafeDirectory(_storage.RootPath);
        EnsureSafeDirectory(_storage.AssetsPath);

        var path = _storage.GetAssetDirectory(id);

        try
        {
            EnsureSafeDirectory(path);
        }
        catch (FileNotFoundException)
        {
            return null;
        }
        catch (DirectoryNotFoundException)
        {
            return null;
        }

        var directory = new DirectoryInfo(path);

        var entries = directory
            .EnumerateFileSystemInfos()
            .Take(3)
            .ToArray();

        if (entries.Length > 2 ||
            entries.Any(entry =>
                entry is not FileInfo ||
                IsLink(entry) ||
                entry.Name is not (
                    "original" or "thumbnail.png")))
        {
            throw new IOException(
                "Unexpected entries in asset directory."
            );
        }

        return entries.Cast<FileInfo>().ToArray();
    }

    private static void EnsureSafeDirectory(string path)
    {
        var attributes = File.GetAttributes(path);

        if ((attributes & FileAttributes.Directory) == 0 ||
            (attributes & FileAttributes.ReparsePoint) != 0)
        {
            throw new IOException(
                "Unsafe storage directory."
            );
        }
    }

    private static bool IsLink(FileSystemInfo entry)
    {
        return
            (entry.Attributes & FileAttributes.ReparsePoint) != 0;
    }

    private static void ValidateIds(
        IReadOnlyList<Guid> ids)
    {
        if (ids.Count == 0 ||
            ids.Count > MaxBatchSize ||
            ids.Any(id => id == Guid.Empty) ||
            ids.Distinct().Count() != ids.Count)
        {
            throw new ArgumentException(
                $"Provide between 1 and {MaxBatchSize} unique asset IDs.",
                nameof(ids)
            );
        }
    }
}
