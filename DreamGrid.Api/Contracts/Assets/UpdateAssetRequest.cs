namespace DreamGrid.Api.Contracts.Assets;

public sealed record UpdateAssetRequest(
    string? Name,
    string? Category
);
