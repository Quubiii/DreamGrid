using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Domain.Entities;

public sealed class Scene
{
    private readonly List<VisibilityZone> _visibilityZones = new();
    
    public Guid Id { get; }
    public string Name { get; private set; }
    
    public MapAsset Map { get; }
    
    public FogOfWarMode FogOfWarMode { get; private set; }

    public bool FogOfWarEnabled => FogOfWarMode != FogOfWarMode.Disabled;
    
    public DateTimeOffset CreatedAt { get; }

    public IReadOnlyList<VisibilityZone> VisibilityZones => _visibilityZones.AsReadOnly();

    public Scene(string name, MapAsset map)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentNullException.ThrowIfNull(map);
        
        Id = Guid.NewGuid();
        Name = name.Trim();
        Map = map;
        FogOfWarMode = FogOfWarMode.Disabled;
        CreatedAt = DateTimeOffset.UtcNow;
    }

    public void Rename(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        Name = name.Trim();
    }

    public void SetFogOfWarMode(FogOfWarMode mode)
    {
        if (!Enum.IsDefined(mode))
        {
            throw new ArgumentOutOfRangeException(nameof(mode));
        }
        
        FogOfWarMode = mode;
    }

    public VisibilityZone AddVisibilityZone(string name, IEnumerable<MapPoint> vertices)
    {
        ArgumentNullException.ThrowIfNull(vertices);

        var points = vertices.ToArray();

        if (points.Any(point => point.X > Map.Width || point.Y > Map.Height))
        {
            throw new ArgumentException("Visibility zone exceeds map boundaries.", nameof(vertices));
        }
        
        var zone = new VisibilityZone(name, points);
        
        _visibilityZones.Add(zone);

        return zone;
    }

    public VisibilityZone AddRectangularVisibilityZone(string name, MapPoint topLeft, MapPoint bottomRight)
    {
        if (bottomRight.X <= topLeft.X || bottomRight.Y <= topLeft.Y)
        {
            throw new ArgumentException("Invalid rectangle dimensions.");
        }

        var vertices = new[]
        {
            topLeft,
            new MapPoint(bottomRight.X, topLeft.Y),
            bottomRight,
            new MapPoint(topLeft.X, bottomRight.Y),
        };
        
        return AddVisibilityZone(name, vertices);
    }

    private VisibilityZone GetVisibilityZone(Guid zoneId)
    {
        return _visibilityZones.FirstOrDefault(zone => zone.Id == zoneId) ?? throw new KeyNotFoundException($"Visibility zone {zoneId} not found.");
    }
    
    public void RemoveVisibilityZone(Guid zoneId)
    {
        var zone = GetVisibilityZone(zoneId);
        
        _visibilityZones.Remove(zone);
    }

    public void RevealZone(Guid zoneId)
    {
        GetVisibilityZone(zoneId).Reveal();
    }
    
    public void ConcealZone(Guid zoneId)
    {
        GetVisibilityZone(zoneId).Conceal();
    }

    public void RevealAllZones()
    {
        foreach (var zone in _visibilityZones)
        {
            zone.Reveal();
        }
    }

    public void ConcealAllZones()
    {
        foreach (var zone in _visibilityZones)
        {
            zone.Conceal();
        }
    }
}