using DreamGrid.Api.Domain.Enums;

namespace DreamGrid.Api.Domain.Entities;

public sealed class Asset
{
    public Guid Id
    {
        get;
    }

    public string Name
    {
        get; private set;
    }

    public string OriginalFileName
    {
        get;
    }

    public AssetCategory Category
    {
        get; private set;
    }

    public string ContentType
    {
        get;
    }

    public int Width
    {
        get;
    }

    public int Height
    {
        get;
    }

    public long FileSize
    {
        get;
    }

    public long ThumbnailSize
    {
        get;
    }

    public DateTimeOffset CreatedAt
    {
        get;
    }

    public double AspectRatio => (double)Width / Height;

    public long TotalSize => FileSize + ThumbnailSize;

    public Asset(
        string name,
        string originalFileName,
        AssetCategory category,
        string contentType,
        int width,
        int height,
        long fileSize,
        long thumbnailSize)
        : this(
            Guid.NewGuid(),
            name,
            originalFileName,
            category,
            contentType,
            width,
            height,
            fileSize,
            thumbnailSize,
            DateTimeOffset.UtcNow)
    {
    }

    public Asset(
        Guid id,
        string name,
        string originalFileName,
        AssetCategory category,
        string contentType,
        int width,
        int height,
        long fileSize,
        long thumbnailSize,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Asset ID cannot be empty.",
                nameof(id)
            );
        }

        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(originalFileName);

        if (!Enum.IsDefined(category))
        {
            throw new ArgumentOutOfRangeException(nameof(category));
        }

        if (contentType is not ("image/png" or "image/jpeg" or "image/webp"))
        {
            throw new ArgumentException(
                "Unsupported image content type.",
                nameof(contentType)
            );
        }

        if (width <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(width));
        }

        if (height <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(height));
        }

        if (fileSize <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(fileSize));
        }

        if (thumbnailSize <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(thumbnailSize));
        }

        Id = id;
        Name = name.Trim();
        OriginalFileName = originalFileName;
        Category = category;
        ContentType = contentType;
        Width = width;
        Height = height;
        FileSize = fileSize;
        ThumbnailSize = thumbnailSize;
        CreatedAt = createdAt.ToUniversalTime();
    }

    public void Rename(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        Name = name.Trim();
    }

    public void ChangeCategory(AssetCategory category)
    {
        if (!Enum.IsDefined(category))
        {
            throw new ArgumentOutOfRangeException(nameof(category));
        }

        Category = category;
    }
}
