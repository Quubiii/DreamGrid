using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Contracts.Scenes;

public sealed record SceneConfigurationResponse(
    ContentTransformResponse Transform,
    string? BackgroundColor,
    string? FrameColor,
    double? FrameWidth,
    GridConfigurationResponse? Grid = null,
    FogOfWarResponse? FogOfWar = null
)
{
    public static SceneConfigurationResponse FromConfiguration(
        SceneConfiguration configuration,
        bool includeZoneNames = true)
    {
        var transform = configuration.Transform;
        var grid = configuration.Grid;

        return new SceneConfigurationResponse(
            new ContentTransformResponse(
                transform.OffsetX,
                transform.OffsetY,
                transform.Scale,
                transform.RotationDegrees,
                transform.FitMode.ToString()
            ),
            configuration.BackgroundColor,
            configuration.FrameColor,
            configuration.FrameWidth,
            new GridConfigurationResponse(
                grid.Visible,
                grid.CellSize,
                grid.OffsetX,
                grid.OffsetY,
                grid.Color,
                grid.Opacity
            ),
            FogOfWarResponse.FromConfiguration(
                configuration.FogOfWar,
                includeZoneNames
            )
        );
    }
}

public sealed record ContentTransformResponse(
    double OffsetX,
    double OffsetY,
    double Scale,
    double RotationDegrees,
    string FitMode
);

public sealed record GridConfigurationResponse(
    bool Visible,
    double CellSize,
    double OffsetX,
    double OffsetY,
    string Color,
    double Opacity
);
