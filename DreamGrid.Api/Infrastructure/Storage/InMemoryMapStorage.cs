using System.Collections.Concurrent;

namespace DreamGrid.Api.Infrastructure.Storage;

public sealed class InMemoryMapStorage
{
    private readonly ConcurrentDictionary<Guid, StoredMap> _maps = new();

    public void Add(Guid mapId, StoredMap map)
    {
        if (!_maps.TryAdd(mapId, map))
        {
            throw new InvalidOperationException($"Map {mapId} already exists.");
        }
    }

    public StoredMap? Get(Guid mapId)
    {
        return _maps.TryGetValue(mapId, out var map) ? map : null;
    }

    public bool Remove(Guid mapId)
    {
        return _maps.TryRemove(mapId, out _);
    }
}