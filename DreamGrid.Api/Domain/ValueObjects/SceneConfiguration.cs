namespace DreamGrid.Api.Domain.ValueObjects;

public sealed record SceneConfiguration
{
    public const double MaxFrameWidth = 0.1;

    public ContentTransform Transform
    {
        get;
    }

    public string? BackgroundColor
    {
        get;
    }
    public string? FrameColor
    {
        get;
    }
    public double? FrameWidth
    {
        get;
    }

    public GridConfiguration Grid
    {
        get;
    }

    public FogOfWarConfiguration FogOfWar
    {
        get;
    }

    public static SceneConfiguration Default
    {
        get;
    } = new(
        ContentTransform.Default,
        null,
        null,
        null
    );

    public SceneConfiguration(
        ContentTransform transform,
        string? backgroundColor,
        string? frameColor,
        double? frameWidth,
        GridConfiguration? grid = null,
        FogOfWarConfiguration? fogOfWar = null)
    {
        ArgumentNullException.ThrowIfNull(transform);

        if (frameWidth is double width &&
            (!double.IsFinite(width) ||
             width < 0 ||
             width > MaxFrameWidth))
        {
            throw new ArgumentOutOfRangeException(
                nameof(frameWidth)
            );
        }

        Transform = transform;

        BackgroundColor = ValidateColor(
            backgroundColor,
            nameof(backgroundColor)
        );

        FrameColor = ValidateColor(
            frameColor,
            nameof(frameColor)
        );

        FrameWidth = frameWidth;

        Grid = grid ?? GridConfiguration.Default;

        FogOfWar = fogOfWar ?? FogOfWarConfiguration.Default;
    }

    private static string? ValidateColor(
        string? value,
        string parameterName)
    {
        if (value is null)
        {
            return null;
        }

        value = value.Trim();

        if (value.Length != 7 ||
            value[0] != '#' ||
            !value.Skip(1).All(Uri.IsHexDigit))
        {
            throw new ArgumentException(
                "Color must use the #RRGGBB format.",
                parameterName
            );
        }

        return value.ToUpperInvariant();
    }
}
