using System.Collections.Concurrent;
using DreamGrid.Api.Domain.Entities;

namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed class InMemorySceneRepository : ISceneRepository
{
    private readonly ConcurrentDictionary<Guid, Scene> _scenes = new();

    public IReadOnlyList<Scene> GetAll()
    {
        return _scenes.Values
            .OrderBy(scene => scene.CreatedAt)
            .ToArray();
    }

    public Scene? GetById(Guid id)
    {
        return _scenes.TryGetValue(id, out var scene) ? scene : null;
    }

    public void Add(Scene scene)
    {
        ArgumentNullException.ThrowIfNull(scene);

        if (!_scenes.TryAdd(scene.Id, scene))
        {
            throw new InvalidOperationException($"Scene {scene.Id} already exists.");
        }
    }

    public bool Remove(Guid id)
    {
        return _scenes.TryRemove(id, out _);
    }
}