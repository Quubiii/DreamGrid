namespace DreamGrid.Api.Contracts.Assets;

public sealed record AssetSceneReference(
    Guid Id,
    string Name
);

public sealed record AssetUsageResponse(
    Guid Id,
    string? Name,
    long TotalBytes,
    IReadOnlyList<AssetSceneReference> Scenes,
    bool CanDelete,
    string? BlockedReason
);

public sealed record AssetDeletionRequest(
    Guid[]? AssetIds,
    bool Confirmed = false
);

public sealed record AssetDeletionPreview(
    IReadOnlyList<AssetUsageResponse> Assets
)
{
    public bool CanDelete =>
        Assets.Count > 0 &&
        Assets.All(asset => asset.CanDelete);

    public long EstimatedRecoverableBytes =>
        CanDelete
            ? Assets.Sum(asset => asset.TotalBytes)
            : 0;
}

public sealed record AssetDeletionResponse(
    AssetDeletionPreview Preview,
    bool Accepted,
    IReadOnlyList<Guid> PendingAssetIds
)
{
    public bool Completed =>
        Accepted && PendingAssetIds.Count == 0;
}
