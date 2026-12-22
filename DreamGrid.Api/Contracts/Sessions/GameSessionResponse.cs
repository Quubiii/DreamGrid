namespace DreamGrid.Api.Contracts.Sessions;

public sealed record GameSessionResponse(
    Guid Id,
    string Name,
    string Status,
    string CreatedAt,
    IReadOnlyList<Guid> SceneIds
);
