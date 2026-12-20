namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed record AssetStorageEntry(
    Guid Id,
    long FileSize,
    long ThumbnailSize
);
