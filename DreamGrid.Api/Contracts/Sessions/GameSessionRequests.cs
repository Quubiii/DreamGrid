namespace DreamGrid.Api.Contracts.Sessions;

public sealed record CreateGameSessionRequest(
    string? Name
);

public sealed record UpdateSessionQueueRequest(
    Guid? SceneId,
    string? Action
);
