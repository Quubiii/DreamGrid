namespace DreamGrid.Api.Infrastructure.Storage;

public sealed class StorageCapacity
{
    public const long MaxRequestSize = AssetStorage.MaxFileSize + 1024L * 1024;

    private const long ProcessingReserve = 4L * 1024 * 1024;

    private readonly AssetStorage _storage;

    private readonly string _uploadTemporaryPath;

    public long MinimumFreeBytes
    {
        get;
    }
    public long LowStorageWarningBytes
    {
        get;
    }

    public StorageCapacity(
        AssetStorage storage,
        IConfiguration configuration)
    {
        _storage = storage;

        _uploadTemporaryPath = Path.GetFullPath(
            Environment.GetEnvironmentVariable("ASPNETCORE_TEMP")
            ?? Path.GetTempPath()
        );

        MinimumFreeBytes = configuration.GetValue<long>(
            "Storage:MinimumFreeBytes",
            512L * 1024 * 1024
        );

        var warningBytes = configuration.GetValue<long>(
            "Storage:LowStorageWarningBytes",
            1024L * 1024 * 1024
        );

        ArgumentOutOfRangeException.ThrowIfNegative(warningBytes);

        LowStorageWarningBytes = Math.Max(
            MinimumFreeBytes,
            warningBytes
        );

        ArgumentOutOfRangeException.ThrowIfNegative(
            MinimumFreeBytes
        );
    }

    public long GetAvailableBytes()
    {
        return GetDriveInfo(_storage.RootPath)
            .AvailableFreeSpace;
    }

    public long GetUploadAvailableBytes()
    {
        return GetDriveInfo(_uploadTemporaryPath)
            .AvailableFreeSpace;
    }

    public long GetTotalBytes()
    {
        return GetDriveInfo(_storage.RootPath)
            .TotalSize;
    }

    public long GetUsedBytes()
    {
        var drive = GetDriveInfo(_storage.RootPath);

        return drive.TotalSize - drive.TotalFreeSpace;
    }

    public bool CanAcceptUpload()
    {
        const long requiredBytes =
            MaxRequestSize +
            AssetStorage.MaxFileSize +
            ProcessingReserve;

        return HasAvailableSpace(
                   _storage.RootPath,
                   requiredBytes
               ) &&
               HasAvailableSpace(
                   _uploadTemporaryPath,
                   requiredBytes
               );
    }

    private bool HasAvailableSpace(
        string path,
        long requiredBytes)
    {
        var availableBytes = GetDriveInfo(path)
            .AvailableFreeSpace;

        return availableBytes >= MinimumFreeBytes &&
               availableBytes - MinimumFreeBytes >= requiredBytes;
    }

    private static DriveInfo GetDriveInfo(string path)
    {
        var drivePath = OperatingSystem.IsWindows()
            ? Path.GetPathRoot(path)!
            : path;

        return new DriveInfo(drivePath);
    }
}
