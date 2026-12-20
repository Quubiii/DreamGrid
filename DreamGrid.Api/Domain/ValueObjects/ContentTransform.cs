using DreamGrid.Api.Domain.Enums;

namespace DreamGrid.Api.Domain.ValueObjects;

public sealed record ContentTransform
{
    public const double MaxOffset = 10.0;

    public const double MinScale = 0.05;
    public const double MaxScale = 20.0;

    public const double MinRotation = -180.0;
    public const double MaxRotation = 180.0;

    public double OffsetX
    {
        get;
    }
    public double OffsetY
    {
        get;
    }
    public double Scale
    {
        get;
    }
    public double RotationDegrees
    {
        get;
    }

    public ContentFitMode FitMode
    {
        get;
    }

    public static ContentTransform Default
    {
        get;
    } = new(
        0,
        0,
        1,
        0,
        ContentFitMode.Contain
    );

    public ContentTransform(
        double offsetX,
        double offsetY,
        double scale,
        double rotationDegrees,
        ContentFitMode fitMode)
    {
        ValidateRange(
            offsetX, -MaxOffset, MaxOffset, nameof(offsetX)
        );

        ValidateRange(
            offsetY, -MaxOffset, MaxOffset, nameof(offsetY)
        );

        ValidateRange(
            scale, MinScale, MaxScale, nameof(scale)
        );

        ValidateRange(
            rotationDegrees,
            MinRotation,
            MaxRotation,
            nameof(rotationDegrees)
        );

        if (!Enum.IsDefined(fitMode))
        {
            throw new ArgumentOutOfRangeException(nameof(fitMode));
        }

        OffsetX = offsetX;
        OffsetY = offsetY;
        Scale = scale;
        RotationDegrees = rotationDegrees;
        FitMode = fitMode;
    }

    private static void ValidateRange(
        double value,
        double minimum,
        double maximum,
        string parameterName)
    {
        if (!double.IsFinite(value) ||
            value < minimum ||
            value > maximum)
        {
            throw new ArgumentOutOfRangeException(
                parameterName,
                $"Value must be between {minimum} and {maximum}."
            );
        }
    }
}
