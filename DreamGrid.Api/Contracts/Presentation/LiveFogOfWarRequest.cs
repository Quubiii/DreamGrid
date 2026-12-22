namespace DreamGrid.Api.Contracts.Presentation;

public sealed record LiveFogOfWarRequest(
    Guid? SceneId,
    long? ExpectedRevision,
    string? Mode,
    Guid? ZoneId,
    bool? IsRevealed
);
