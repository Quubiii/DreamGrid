namespace DreamGrid.Api.Contracts.Scenes;

public sealed record SceneConfigurationRequest(
    ContentTransformRequest? Transform,
    string? BackgroundColor,
    string? FrameColor,
    double? FrameWidth,
    GridConfigurationRequest? Grid = null,
    FogOfWarRequest? FogOfWar = null
);

public sealed record ContentTransformRequest(
    double? OffsetX,
    double? OffsetY,
    double? Scale,
    double? RotationDegrees,
    string? FitMode
);

public sealed record GridConfigurationRequest(
    bool? Visible,
    double? CellSize,
    double? OffsetX,
    double? OffsetY,
    string? Color,
    double? Opacity
);
