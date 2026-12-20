namespace DreamGrid.Api.Contracts.Scenes;

public sealed record SceneConfigurationRequest(
    ContentTransformRequest? Transform,
    string? BackgroundColor,
    string? FrameColor,
    double? FrameWidth
);

public sealed record ContentTransformRequest(
    double? OffsetX,
    double? OffsetY,
    double? Scale,
    double? RotationDegrees,
    string? FitMode
);
