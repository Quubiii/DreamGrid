using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Domain.Entities;

public sealed class VisibilityZone
{
    public const int MaxNameLength = 100;
    public const int MaxVertices = 64;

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
        get;
    }

    public VisibilityZone(
        Guid id,
        string name,
        IReadOnlyList<MapPoint> vertices,
        bool isRevealed)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Invalid visibility zone ID.",
                nameof(id)
            );
        }

        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentNullException.ThrowIfNull(vertices);

        name = name.Trim();

        if (name.Length > MaxNameLength)
        {
            throw new ArgumentException(
                "Visibility zone name is too long.",
                nameof(name)
            );
        }

        var points = vertices.ToArray();

        if (points.Length < 3 || points.Length > MaxVertices)
        {
            throw new ArgumentException(
                "Invalid number of visibility zone vertices.",
                nameof(vertices)
            );
        }

        if (points.Distinct().Count() != points.Length)
        {
            throw new ArgumentException(
                "Polygon vertices must be unique.",
                nameof(vertices)
            );
        }

        double area = 0;

        for (var i = 0; i < points.Length; i++)
        {
            var current = points[i];
            var next = points[(i + 1) % points.Length];

            area +=
                current.X * next.Y -
                next.X * current.Y;
        }

        if (!double.IsFinite(area) ||
            Math.Abs(area) < 0.0000000001)
        {
            throw new ArgumentException(
                "A visibility zone must have a non-zero area.",
                nameof(vertices)
            );
        }

        Id = id;
        Name = name;
        Vertices = Array.AsReadOnly(points);
        IsRevealed = isRevealed;
    }

    public VisibilityZone WithVisibility(bool isRevealed)
    {
        return new VisibilityZone(
            Id,
            Name,
            Vertices,
            isRevealed
        );
    }
}
