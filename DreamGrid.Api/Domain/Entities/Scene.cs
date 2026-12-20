using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Domain.Entities;

public sealed class Scene
{
    public const int MaxNameLength = 120;
    public const int MaxNotesLength = 10000;

    private readonly List<VisibilityZone> _visibilityZones = new();

    public Guid Id
    {
        get;
    }
    public string Name
    {
        get; private set;
    }

    public Guid? AssetId
    {
        get; private set;
    }

    public PresentationMode PresentationMode
    {
        get; private set;
    }

    public FogOfWarMode FogOfWarMode
    {
        get; private set;
    }

    public bool FogOfWarEnabled => FogOfWarMode != FogOfWarMode.Disabled;

    public DateTimeOffset CreatedAt
    {
        get;
    }

    public IReadOnlyList<VisibilityZone> VisibilityZones => _visibilityZones.AsReadOnly();

    public SceneConfiguration Configuration { get; private set; } = SceneConfiguration.Default;

    public string GmNotes { get; private set; } = string.Empty;

    public Scene(
        string name,
        Guid? assetId,
        PresentationMode presentationMode)
        : this(
            Guid.NewGuid(),
            name,
            assetId,
            presentationMode,
            DateTimeOffset.UtcNow)
    {
    }

    internal Scene(
        Guid id,
        string name,
        Guid? assetId,
        PresentationMode presentationMode,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Scene ID cannot be empty.",
                nameof(id)
            );
        }

        if (!Enum.IsDefined(presentationMode))
        {
            throw new ArgumentOutOfRangeException(
                nameof(presentationMode)
            );
        }

        if (assetId == Guid.Empty)
        {
            throw new ArgumentException(
                "Asset ID cannot be empty.",
                nameof(assetId)
            );
        }

        if (presentationMode != PresentationMode.Ambient &&
            assetId is null)
        {
            throw new ArgumentException(
                "An asset is required for this presentation mode.",
                nameof(assetId)
            );
        }

        Id = id;
        Name = ValidateName(name);
        AssetId = assetId;
        PresentationMode = presentationMode;
        FogOfWarMode = FogOfWarMode.Disabled;
        CreatedAt = createdAt.ToUniversalTime();
    }

    public void Rename(string name)
    {
        Name = ValidateName(name);
    }

    public void ChangePresentation(
        Guid? assetId,
        PresentationMode presentationMode)
    {
        if (!Enum.IsDefined(presentationMode))
        {
            throw new ArgumentOutOfRangeException(
                nameof(presentationMode)
            );
        }

        if (assetId == Guid.Empty)
        {
            throw new ArgumentException(
                "Asset ID cannot be empty.",
                nameof(assetId)
            );
        }

        if (presentationMode != PresentationMode.Ambient &&
            assetId is null)
        {
            throw new ArgumentException(
                "An asset is required for this presentation mode.",
                nameof(assetId)
            );
        }

        if ((AssetId != assetId ||
             PresentationMode != presentationMode) &&
            (FogOfWarEnabled || VisibilityZones.Count > 0))
        {
            throw new InvalidOperationException(
                "Clear fog-of-war configuration before changing presentation."
            );
        }

        AssetId = assetId;
        PresentationMode = presentationMode;
    }

    public void SetFogOfWarMode(FogOfWarMode mode)
    {
        if (!Enum.IsDefined(mode))
        {
            throw new ArgumentOutOfRangeException(nameof(mode));
        }

        FogOfWarMode = mode;
    }

    public VisibilityZone AddVisibilityZone(
        string name,
        IEnumerable<MapPoint> vertices,
        Asset asset)
    {
        ArgumentNullException.ThrowIfNull(vertices);
        ArgumentNullException.ThrowIfNull(asset);

        if (AssetId != asset.Id)
        {
            throw new ArgumentException(
                "Asset does not belong to this scene.",
                nameof(asset)
            );
        }

        if (PresentationMode is not (
            PresentationMode.Battlemap or
            PresentationMode.WorldMap))
        {
            throw new InvalidOperationException(
                "Visibility zones are not supported in this mode."
            );
        }

        var points = vertices.ToArray();

        if (points.Any(point =>
                point.X > asset.Width ||
                point.Y > asset.Height))
        {
            throw new ArgumentException(
                "Visibility zone exceeds image boundaries.",
                nameof(vertices)
            );
        }

        var zone = new VisibilityZone(name, points);

        _visibilityZones.Add(zone);

        return zone;
    }

    public VisibilityZone AddRectangularVisibilityZone(
        string name,
        MapPoint topLeft,
        MapPoint bottomRight,
        Asset asset)
    {
        if (bottomRight.X <= topLeft.X ||
            bottomRight.Y <= topLeft.Y)
        {
            throw new ArgumentException(
                "Invalid rectangle dimensions."
            );
        }

        var vertices = new[]
        {
            topLeft,
            new MapPoint(bottomRight.X, topLeft.Y),
            bottomRight,
            new MapPoint(topLeft.X, bottomRight.Y)
        };

        return AddVisibilityZone(name, vertices, asset);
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

    private static string ValidateName(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        name = name.Trim();

        if (name.Length > MaxNameLength)
        {
            throw new ArgumentException(
                "Scene name is too long.",
                nameof(name)
            );
        }

        return name;
    }

    public void Configure(SceneConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        Configuration = configuration;
    }

    public void UpdateGmNotes(string? notes)
    {
        notes ??= string.Empty;

        if (notes.Length > MaxNotesLength)
        {
            throw new ArgumentException(
                "GM notes are too long.",
                nameof(notes)
            );
        }

        GmNotes = notes;
    }

    public Scene Duplicate(string name)
    {
        if (FogOfWarEnabled || VisibilityZones.Count > 0)
        {
            throw new InvalidOperationException(
                "Duplicating fog-of-war state is not implemented yet."
            );
        }

        var duplicate = new Scene(
            name,
            AssetId,
            PresentationMode
        );

        duplicate.Configure(Configuration);
        duplicate.UpdateGmNotes(GmNotes);

        return duplicate;
    }
}
