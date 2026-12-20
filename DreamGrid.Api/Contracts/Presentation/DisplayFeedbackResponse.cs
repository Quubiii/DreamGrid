namespace DreamGrid.Api.Contracts.Presentation;

public sealed record DisplayGeometry(
    int ViewportWidth,
    int ViewportHeight,
    double DevicePixelRatio
)
{
    public bool IsValid =>
        ViewportWidth is >= 1 and <= 32768 &&
        ViewportHeight is >= 1 and <= 32768 &&
        double.IsFinite(DevicePixelRatio) &&
        DevicePixelRatio is >= 0.1 and <= 16;
}

public sealed record DisplayFeedbackRequest(
    Guid DisplayId,
    long? Sequence,
    long? Revision,
    long? RenderedRevision,
    string? Status,
    DisplayGeometry? Geometry = null,
    int? CalibrationDiameter = null
);

public sealed record DisplayFeedbackResponse(
    Guid DisplayId,
    long Sequence,
    long Revision,
    long? RenderedRevision,
    string Status,
    DateTimeOffset LastSeenAt,
    DisplayGeometry? Geometry = null,
    int? CalibrationDiameter = null
);
