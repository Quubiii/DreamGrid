using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Contracts.Scenes;

public sealed record MapPointRequest(
    double? X,
    double? Y
);

public sealed record VisibilityZoneRequest(
    Guid? Id,
    string? Name,
    MapPointRequest?[]? Vertices,
    bool? IsRevealed
);

public sealed record FogOfWarRequest(
    string? Mode,
    VisibilityZoneRequest?[]? Zones)
{
    public FogOfWarConfiguration ToConfiguration()
    {
        if (
            !Enum.TryParse<FogOfWarMode>(
                Mode,
                ignoreCase: true,
                out var mode
            ) ||
            !string.Equals(
                Enum.GetName(mode),
                Mode,
                StringComparison.OrdinalIgnoreCase
            )
        )
        {
            throw new ArgumentException(
                "Invalid fog-of-war mode."
            );
        }

        if (
            Zones is null ||
            Zones.Length > FogOfWarConfiguration.MaxZones
        )
        {
            throw new ArgumentException(
                "Invalid visibility zones."
            );
        }

        var zones = new List<VisibilityZone>();

        foreach (var zone in Zones)
        {
            if (
                zone is null ||
                zone.Id is not Guid id ||
                zone.Name is not string name ||
                zone.IsRevealed is not bool revealed ||
                zone.Vertices is null ||
                zone.Vertices.Length < 3 ||
                zone.Vertices.Length > VisibilityZone.MaxVertices
            )
            {
                throw new ArgumentException(
                    "Incomplete visibility zone."
                );
            }

            var vertices = new List<MapPoint>();

            foreach (var vertex in zone.Vertices)
            {
                if (
                    vertex?.X is not double x ||
                    vertex.Y is not double y
                )
                {
                    throw new ArgumentException(
                        "Incomplete visibility zone vertex."
                    );
                }

                vertices.Add(new MapPoint(x, y));
            }

            zones.Add(
                new VisibilityZone(
                    id,
                    name,
                    vertices,
                    revealed
                )
            );
        }

        return new FogOfWarConfiguration(mode, zones);
    }
}
