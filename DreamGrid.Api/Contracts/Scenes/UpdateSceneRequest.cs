namespace DreamGrid.Api.Contracts.Scenes;

public sealed record UpdateSceneRequest(
    string? Name,
    Guid? AssetId,
    string? PresentationMode,
    SceneConfigurationRequest? Configuration,
    string? GmNotes
);
