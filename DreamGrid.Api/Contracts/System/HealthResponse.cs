namespace DreamGrid.Api.Contracts.System;

public sealed record HealthResponse(
    string Name,
    string Status,
    string Version,
    HealthChecksResponse Checks
);

public sealed record HealthChecksResponse(
    bool Api,
    bool Database,
    bool Storage
);
