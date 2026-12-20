namespace DreamGrid.Api.Contracts.Scenes;

public sealed record CreateSceneRequest(
    string? Name,
    Guid? AssetId,
    string? PresentationMode
);
