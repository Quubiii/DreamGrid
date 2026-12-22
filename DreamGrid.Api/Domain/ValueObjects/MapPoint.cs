using System.Text.Json.Serialization;

namespace DreamGrid.Api.Domain.ValueObjects;

public readonly record struct MapPoint
{
    public double X
    {
        get;
    }

    public double Y
    {
        get;
    }

    [JsonConstructor]
    public MapPoint(double x, double y)
    {
        if (!double.IsFinite(x) || x < 0 || x > 1)
        {
            throw new ArgumentOutOfRangeException(nameof(x));
        }

        if (!double.IsFinite(y) || y < 0 || y > 1)
        {
            throw new ArgumentOutOfRangeException(nameof(y));
        }

        X = x;
        Y = y;
    }
}
