using System.Text.Json.Serialization;
using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Contracts.Scenes;

public sealed record MapPointResponse(
    double X,
    double Y
);

public sealed record VisibilityZoneResponse(
    Guid Id,
    [property: JsonIgnore(
        Condition = JsonIgnoreCondition.WhenWritingNull
    )]
    string? Name,
    IReadOnlyList<MapPointResponse> Vertices,
    bool IsRevealed
);

public sealed record FogOfWarResponse(
    string Mode,
    IReadOnlyList<VisibilityZoneResponse> Zones)
{
    public static FogOfWarResponse FromConfiguration(
        FogOfWarConfiguration configuration,
        bool includeZoneNames = true)
    {
        return new FogOfWarResponse(
            configuration.Mode.ToString(),
            configuration.Zones
                .Select(zone =>
                    new VisibilityZoneResponse(
                        zone.Id,
                        includeZoneNames
                            ? zone.Name
                            : null,
                        zone.Vertices
                            .Select(point =>
                                new MapPointResponse(
                                    point.X,
                                    point.Y
                                )
                            )
                            .ToArray(),
                        zone.IsRevealed
                    )
                )
                .ToArray()
        );
    }
}
