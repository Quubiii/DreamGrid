namespace DreamGrid.Api.Infrastructure.Storage;

public sealed class AssetStorage
{
    public const long MaxFileSize = 32L * 1024 * 1024;

    private const int CopyBufferSize = 64 * 1024;

    public string RootPath
    {
        get;
    }

    public string AssetsPath
    {
        get;
    }

    public string TemporaryPath
    {
        get;
    }

    public AssetStorage(
        IHostEnvironment environment,
        IConfiguration configuration)
    {
        RootPath = Path.GetFullPath(
            configuration["Storage:RootPath"] ?? "Data",
            environment.ContentRootPath
        );

        AssetsPath = Path.Combine(RootPath, "assets");

        TemporaryPath = Path.Combine(RootPath, "temp");

        Directory.CreateDirectory(AssetsPath);
        Directory.CreateDirectory(TemporaryPath);
    }

    private static string GetDirectory(string root, Guid id)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Asset ID cannot be empty.",
                nameof(id)
            );
        }

        return Path.Combine(root, id.ToString("N"));
    }

    public string GetAssetDirectory(Guid id)
    {
        return GetDirectory(AssetsPath, id);
    }

    public string GetTemporaryDirectory(Guid id)
    {
        return GetDirectory(TemporaryPath, id);
    }

    public string GetOriginalPath(Guid id)
    {
        return Path.Combine(
            GetAssetDirectory(id),
            "original"
        );
    }

    public string GetThumbnailPath(Guid id)
    {
        return Path.Combine(
            GetAssetDirectory(id),
            "thumbnail.png"
        );
    }

    public string GetTemporaryOriginalPath(Guid id)
    {
        return Path.Combine(
            GetTemporaryDirectory(id),
            "original"
        );
    }

    public string GetTemporaryThumbnailPath(Guid id)
    {
        return Path.Combine(
            GetTemporaryDirectory(id),
            "thumbnail.png"
        );
    }

    public async Task<long> WriteTemporaryOriginalAsync(
        Guid id,
        Stream source,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(source);

        Directory.CreateDirectory(
            GetTemporaryDirectory(id)
        );

        await using var destination = new FileStream(
            GetTemporaryOriginalPath(id),
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None,
            bufferSize: 4096,
            useAsync: true
        );

        var buffer = new byte[CopyBufferSize];

        long totalBytes = 0;

        int bytesRead;

        while ((bytesRead = await source.ReadAsync(
                   buffer.AsMemory(),
                   cancellationToken)) > 0)
        {
            totalBytes += bytesRead;

            if (totalBytes > MaxFileSize)
            {
                throw new InvalidDataException(
                    "Asset exceeds the maximum file size."
                );
            }

            await destination.WriteAsync(
                buffer.AsMemory(0, bytesRead),
                cancellationToken
            );
        }

        if (totalBytes == 0)
        {
            throw new InvalidDataException(
                "Asset file is empty."
            );
        }

        return totalBytes;
    }

    public void MoveToLibrary(Guid id)
    {
        var temporaryDirectory = GetTemporaryDirectory(id);

        var assetDirectory = GetAssetDirectory(id);

        if (!File.Exists(GetTemporaryOriginalPath(id)) ||
            !File.Exists(GetTemporaryThumbnailPath(id)))
        {
            throw new InvalidOperationException(
                "Asset files are incomplete."
            );
        }

        Directory.Move(
            temporaryDirectory,
            assetDirectory
        );
    }

    public void DiscardTemporary(Guid id)
    {
        var directory = GetTemporaryDirectory(id);

        if (Directory.Exists(directory))
        {
            Directory.Delete(directory, recursive: true);
        }
    }
}
