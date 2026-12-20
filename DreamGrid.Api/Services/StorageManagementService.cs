using DreamGrid.Api.Contracts.Storage;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;

namespace DreamGrid.Api.Services;

public sealed class StorageManagementService
{
    private const int MaxReportedIssues = 100;

    private readonly AssetStorage _storage;
    private readonly StorageCapacity _capacity;
    private readonly IAssetRepository _repository;
    private readonly ILogger<StorageManagementService> _logger;

    public StorageManagementService(
        AssetStorage storage,
        StorageCapacity capacity,
        IAssetRepository repository,
        ILogger<StorageManagementService> logger)
    {
        _storage = storage;
        _capacity = capacity;
        _repository = repository;
        _logger = logger;
    }

    public StorageResponse GetReport(
        CancellationToken cancellationToken = default)
    {
        EnsureSafeRoots();

        var entries = _repository.GetStorageEntries();

        var usage = MeasureUsage(
            entries,
            cancellationToken
        );

        var integrity = CheckIntegrity(
            entries,
            cancellationToken
        );

        var availableBytes = _capacity.GetAvailableBytes();
        var uploadAvailableBytes = _capacity.GetUploadAvailableBytes();

        var canAcceptUpload = _capacity.CanAcceptUpload();

        var status = !canAcceptUpload
            ? "Critical"
            : Math.Min(availableBytes, uploadAvailableBytes)
                <= _capacity.LowStorageWarningBytes
                ? "Warning"
                : "Healthy";

        var disk = new StorageDiskResponse(
            _capacity.GetTotalBytes(),
            _capacity.GetUsedBytes(),
            availableBytes,
            uploadAvailableBytes,
            _capacity.MinimumFreeBytes,
            _capacity.LowStorageWarningBytes,
            canAcceptUpload,
            status
        );

        return new StorageResponse(
            disk,
            usage,
            integrity,
            DateTimeOffset.UtcNow
        );
    }

    public void CleanupInterruptedUploads()
    {
        try
        {
            EnsureSafeRoots();

            var temporaryRoot = new DirectoryInfo(
                _storage.TemporaryPath
            );

            foreach (var entry in temporaryRoot.EnumerateFileSystemInfos())
            {
                if (entry is not DirectoryInfo directory ||
                    IsLink(directory) ||
                    !TryGetAssetId(directory.Name, out var id))
                {
                    continue;
                }

                try
                {
                    if (_repository.GetById(id) is not null ||
                        Path.Exists(_storage.GetAssetDirectory(id)))
                    {
                        continue;
                    }

                    var files = directory
                        .EnumerateFileSystemInfos()
                        .Take(3)
                        .ToArray();

                    if (files.Length > 2 ||
                        files.Any(file =>
                            file is not FileInfo ||
                            IsLink(file) ||
                            file.Name is not ("original" or "thumbnail.png")))
                    {
                        continue;
                    }

                    foreach (var file in files)
                    {
                        file.Delete();
                    }

                    directory.Delete(recursive: false);

                    _logger.LogInformation(
                        "Removed interrupted upload {AssetId}.",
                        id
                    );
                }
                catch (Exception exception)
                {
                    _logger.LogError(
                        exception,
                        "Failed to clean interrupted upload {AssetId}.",
                        id
                    );
                }
            }
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Interrupted upload cleanup failed."
            );
        }
    }

    // Storage usage

    private StorageUsageResponse MeasureUsage(
        IReadOnlyList<AssetStorageEntry> entries,
        CancellationToken cancellationToken)
    {
        long originalBytes = 0;
        long thumbnailBytes = 0;
        long temporaryBytes = 0;
        long databaseBytes = 0;
        long otherDataBytes = 0;

        var options = new EnumerationOptions
        {
            RecurseSubdirectories = true,
            IgnoreInaccessible = false,
            AttributesToSkip = FileAttributes.ReparsePoint
        };

        var root = new DirectoryInfo(_storage.RootPath);

        foreach (var file in root.EnumerateFiles("*", options))
        {
            cancellationToken.ThrowIfCancellationRequested();

            var relativePath = Path.GetRelativePath(
                _storage.RootPath,
                file.FullName
            );

            var parts = relativePath.Split(
                Path.DirectorySeparatorChar
            );

            var size = file.Length;

            if (parts.Length >= 2 && parts[0] == "temp")
            {
                temporaryBytes += size;
            }
            else if (parts.Length == 3 &&
                     parts[0] == "assets" &&
                     TryGetAssetId(parts[1], out _))
            {
                switch (parts[2])
                {
                    case "original":
                        originalBytes += size;
                        break;

                    case "thumbnail.png":
                        thumbnailBytes += size;
                        break;

                    default:
                        otherDataBytes += size;
                        break;
                }
            }
            else if (parts.Length == 1 &&
                     parts[0] is (
                         "dreamgrid.db" or
                         "dreamgrid.db-wal" or
                         "dreamgrid.db-shm" or
                         "dreamgrid.db-journal"))
            {
                databaseBytes += size;
            }
            else
            {
                otherDataBytes += size;
            }
        }

        return new StorageUsageResponse(
            entries.Count,
            entries.Sum(entry => entry.FileSize),
            entries.Sum(entry => entry.ThumbnailSize),
            originalBytes,
            thumbnailBytes,
            temporaryBytes,
            databaseBytes,
            otherDataBytes
        );
    }

    // Integrity checking

    private StorageIntegrityResponse CheckIntegrity(
        IReadOnlyList<AssetStorageEntry> entries,
        CancellationToken cancellationToken)
    {
        var registered = entries.ToDictionary(entry => entry.Id);
        var seen = new HashSet<Guid>();

        var issues = new List<StorageIssueResponse>();

        var issueCount = 0;

        void AddIssue(
            string code,
            string entry,
            string message)
        {
            issueCount++;

            if (issues.Count < MaxReportedIssues)
            {
                issues.Add(new StorageIssueResponse(
                    code,
                    entry,
                    message
                ));
            }
        }

        var assetsRoot = new DirectoryInfo(_storage.AssetsPath);

        foreach (var entry in assetsRoot.EnumerateFileSystemInfos())
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (entry is not DirectoryInfo directory ||
                IsLink(directory) ||
                !TryGetAssetId(directory.Name, out var id))
            {
                AddIssue(
                    "UnexpectedAssetEntry",
                    entry.Name,
                    "Unexpected entry in asset storage."
                );

                continue;
            }

            seen.Add(id);

            if (!registered.TryGetValue(id, out var metadata))
            {
                AddIssue(
                    "OrphanedAssetDirectory",
                    directory.Name,
                    "Asset directory has no database record."
                );

                continue;
            }

            long? originalSize = null;
            long? thumbnailSize = null;

            foreach (var child in directory.EnumerateFileSystemInfos())
            {
                cancellationToken.ThrowIfCancellationRequested();

                if (child is FileInfo file && !IsLink(file))
                {
                    if (file.Name == "original")
                    {
                        originalSize = file.Length;
                        continue;
                    }

                    if (file.Name == "thumbnail.png")
                    {
                        thumbnailSize = file.Length;
                        continue;
                    }
                }

                AddIssue(
                    "UnexpectedAssetFile",
                    $"{id:N}/{child.Name}",
                    "Unexpected entry in asset directory."
                );
            }

            if (originalSize is null)
            {
                AddIssue(
                    "MissingOriginal",
                    id.ToString("N"),
                    "Original image is missing."
                );
            }
            else if (originalSize != metadata.FileSize)
            {
                AddIssue(
                    "OriginalSizeMismatch",
                    id.ToString("N"),
                    "Original image size differs from metadata."
                );
            }

            if (thumbnailSize is null)
            {
                AddIssue(
                    "MissingThumbnail",
                    id.ToString("N"),
                    "Thumbnail is missing."
                );
            }
            else if (thumbnailSize != metadata.ThumbnailSize)
            {
                AddIssue(
                    "ThumbnailSizeMismatch",
                    id.ToString("N"),
                    "Thumbnail size differs from metadata."
                );
            }
        }

        foreach (var entry in entries)
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (!seen.Contains(entry.Id))
            {
                AddIssue(
                    "MissingAssetDirectory",
                    entry.Id.ToString("N"),
                    "Database record has no asset directory."
                );
            }
        }

        var temporaryRoot = new DirectoryInfo(
            _storage.TemporaryPath
        );

        foreach (var entry in temporaryRoot.EnumerateFileSystemInfos())
        {
            cancellationToken.ThrowIfCancellationRequested();

            AddIssue(
                "RemainingTemporaryEntry",
                entry.Name,
                "Temporary data remains in storage."
            );
        }

        return new StorageIntegrityResponse(
            issueCount == 0,
            issueCount,
            issues
        );
    }

    // Helper methods

    private void EnsureSafeRoots()
    {
        if (IsLink(new DirectoryInfo(_storage.RootPath)) ||
            IsLink(new DirectoryInfo(_storage.AssetsPath)) ||
            IsLink(new DirectoryInfo(_storage.TemporaryPath)))
        {
            throw new IOException(
                "Storage directories must not be symbolic links."
            );
        }
    }

    private static bool IsLink(FileSystemInfo entry)
    {
        return (entry.Attributes & FileAttributes.ReparsePoint) != 0;
    }

    private static bool TryGetAssetId(
        string name,
        out Guid id)
    {
        return Guid.TryParseExact(name, "N", out id) &&
               id != Guid.Empty &&
               name == id.ToString("N");
    }
}
