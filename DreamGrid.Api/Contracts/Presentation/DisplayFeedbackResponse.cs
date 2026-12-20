namespace DreamGrid.Api.Contracts.Presentation;

public sealed record DisplayFeedbackRequest(
    Guid DisplayId,
    long? Sequence,
    long? Revision,
    long? RenderedRevision,
    string? Status
);

public sealed record DisplayFeedbackResponse(
    Guid DisplayId,
    long Sequence,
    long Revision,
    long? RenderedRevision,
    string Status,
    DateTimeOffset LastSeenAt
);
