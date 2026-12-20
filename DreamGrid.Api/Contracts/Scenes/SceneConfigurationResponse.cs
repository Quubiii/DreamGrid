using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Contracts.Scenes;

public sealed record SceneConfigurationResponse(
    ContentTransformResponse Transform,
    string? BackgroundColor,
    string? FrameColor,
    double? FrameWidth
)
{
    public static SceneConfigurationResponse FromConfiguration(
        SceneConfiguration configuration)
    {
        var transform = configuration.Transform;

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
            configuration.FrameWidth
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
