using DreamGrid.Api.Contracts.Scenes;

namespace DreamGrid.Api.Contracts.Presentation;

public sealed record PresentationAssetResponse(
    Guid Id,
    int Width,
    int Height
);

public sealed record PublishedSceneResponse(
    Guid SceneId,
    string PresentationMode,
    PresentationAssetResponse? Asset,
    SceneConfigurationResponse Configuration
);

public sealed record PresentationResponse(
    long Revision,
    string Mode,
    PublishedSceneResponse? Scene
);
