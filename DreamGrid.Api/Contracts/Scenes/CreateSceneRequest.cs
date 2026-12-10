namespace DreamGrid.Api.Contracts.Scenes;

public sealed record CreateSceneRequest(
    string Name,
    CreateMapRequest Map
);

public sealed record CreateMapRequest(
    string Name,
    string OriginalFileName,
    int Width,
    int Height
);