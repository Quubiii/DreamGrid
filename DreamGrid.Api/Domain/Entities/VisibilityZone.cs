using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Domain.Entities;

public sealed class VisibilityZone
{
    public Guid Id
    {
        get;
    }
    public string Name
    {
        get;
    }

    public IReadOnlyList<MapPoint> Vertices
    {
        get;
    }

    public bool IsRevealed
    {
        get; private set;
    }

    internal VisibilityZone(string name, IEnumerable<MapPoint> vertices)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentNullException.ThrowIfNull(vertices);

        var points = vertices.ToArray();

        if (points.Length < 3)
        {
            throw new ArgumentException("A visibility zone requires at least three vertices.", nameof(vertices));
        }

        if (points.Distinct().Count() != points.Length)
        {
            throw new ArgumentException("Polygon vertices must be unique.", nameof(vertices));
        }

        double area = 0;

        for (int i = 0; i < points.Length; i++)
        {
            var current = points[i];
            var next = points[(i + 1) % points.Length];

            area += current.X * next.Y - next.X * current.Y;
        }

        if (!double.IsFinite(area) || area == 0)
        {
            throw new ArgumentException("A visibility zone must have a non-zero area.", nameof(vertices));
        }

        Id = Guid.NewGuid();
        Name = name.Trim();
        Vertices = Array.AsReadOnly(points);
        IsRevealed = false;
    }

    internal void Reveal()
    {
        IsRevealed = true;
    }

    internal void Conceal()
    {
        IsRevealed = false;
    }
}
