using DreamGrid.Api.Domain.Entities;

namespace DreamGrid.Api.Contracts.Assets;

public sealed record AssetResponse(
    Guid Id,
    string Name,
    string OriginalFileName,
    string Category,
    string ContentType,
    int Width,
    int Height,
    long FileSize,
    long ThumbnailSize,
    long TotalSize,
    double AspectRatio,
    DateTimeOffset CreatedAt
)
{
    public static AssetResponse FromAsset(Asset asset)
    {
        return new AssetResponse(
            asset.Id,
            asset.Name,
            asset.OriginalFileName,
            asset.Category.ToString(),
            asset.ContentType,
            asset.Width,
            asset.Height,
            asset.FileSize,
            asset.ThumbnailSize,
            asset.TotalSize,
            asset.AspectRatio,
            asset.CreatedAt
        );
    }
}
