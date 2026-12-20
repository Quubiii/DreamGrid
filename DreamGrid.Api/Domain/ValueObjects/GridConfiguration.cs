namespace DreamGrid.Api.Domain.ValueObjects;

public sealed record GridConfiguration
{
    public const double MinCellSize = 10;
    public const double MaxCellSize = 400;
    public const double MaxOffset = 400;

    public bool Visible
    {
        get;
    }
    public double CellSize
    {
        get;
    }
    public double OffsetX
    {
        get;
    }
    public double OffsetY
    {
        get;
    }
    public string Color
    {
        get;
    }
    public double Opacity
    {
        get;
    }

    public static GridConfiguration Default
    {
        get;
    } = new(
        false,
        80,
        0,
        0,
        "#FFFFFF",
        0.5
    );

    public GridConfiguration(
        bool visible,
        double cellSize,
        double offsetX,
        double offsetY,
        string color,
        double opacity)
    {
        ValidateRange(
            cellSize,
            MinCellSize,
            MaxCellSize,
            nameof(cellSize)
        );

        ValidateRange(
            offsetX,
            -MaxOffset,
            MaxOffset,
            nameof(offsetX)
        );

        ValidateRange(
            offsetY,
            -MaxOffset,
            MaxOffset,
            nameof(offsetY)
        );

        ValidateRange(
            opacity,
            0,
            1,
            nameof(opacity)
        );

        if (color is null ||
            color.Length != 7 ||
            color[0] != '#' ||
            !color.Skip(1).All(Uri.IsHexDigit))
        {
            throw new ArgumentException(
                "Grid color must use the #RRGGBB format.",
                nameof(color)
            );
        }

        Visible = visible;
        CellSize = cellSize;
        OffsetX = offsetX;
        OffsetY = offsetY;
        Color = color.ToUpperInvariant();
        Opacity = opacity;
    }

    private static void ValidateRange(
        double value,
        double min,
        double max,
        string parameterName)
    {
        if (!double.IsFinite(value) ||
            value < min ||
            value > max)
        {
            throw new ArgumentOutOfRangeException(
                parameterName
            );
        }
    }
}
