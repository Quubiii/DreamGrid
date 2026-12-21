using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;

namespace DreamGrid.Api.Domain.ValueObjects;

public sealed class FogOfWarConfiguration
{
    public const int MaxZones = 128;

    public FogOfWarMode Mode
    {
        get;
    }

    public IReadOnlyList<VisibilityZone> Zones
    {
        get;
    }

    public static FogOfWarConfiguration Default
    {
        get;
    } =
        new(
            FogOfWarMode.Disabled,
            Array.Empty<VisibilityZone>()
        );

    internal bool HasSettings =>
        Mode != FogOfWarMode.Disabled ||
        Zones.Count > 0;

    public FogOfWarConfiguration(
        FogOfWarMode mode,
        IReadOnlyList<VisibilityZone> zones)
    {
        if (!Enum.IsDefined(mode))
        {
            throw new ArgumentOutOfRangeException(nameof(mode));
        }

        ArgumentNullException.ThrowIfNull(zones);

        if (zones.Count > MaxZones)
        {
            throw new ArgumentException(
                "Too many visibility zones.",
                nameof(zones)
            );
        }

        var items = zones.ToArray();

        if (items.Any(zone => zone is null))
        {
            throw new ArgumentException(
                "Visibility zones cannot be null.",
                nameof(zones)
            );
        }

        if (items.Select(zone => zone.Id).Distinct().Count()
            != items.Length)
        {
            throw new ArgumentException(
                "Visibility zone IDs must be unique.",
                nameof(zones)
            );
        }

        Mode = mode;
        Zones = Array.AsReadOnly(items);
    }

    public FogOfWarConfiguration WithMode(FogOfWarMode mode)
    {
        return new FogOfWarConfiguration(mode, Zones);
    }

    public FogOfWarConfiguration WithAllVisibility(
        bool isRevealed)
    {
        return new FogOfWarConfiguration(
            Mode,
            Zones
                .Select(zone => zone.WithVisibility(isRevealed))
                .ToArray()
        );
    }
}
