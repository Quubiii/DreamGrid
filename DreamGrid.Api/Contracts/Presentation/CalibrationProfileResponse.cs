namespace DreamGrid.Api.Contracts.Presentation;

public sealed record CalibrationProfileResponse(
    int Diameter,
    int Spacing,
    DisplayGeometry Geometry,
    DateTimeOffset CalibratedAt
)
{
    public int CellSize => Diameter + Spacing;
}

public sealed record ConfirmCalibrationRequest(
    int? Diameter,
    int? Spacing
);
