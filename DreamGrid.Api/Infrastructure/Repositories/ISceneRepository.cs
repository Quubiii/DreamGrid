using DreamGrid.Api.Domain.Entities;

namespace DreamGrid.Api.Infrastructure.Repositories;

public interface ISceneRepository
{
    IReadOnlyList<Scene> GetAll();

    Scene? GetById(Guid id);

    void Add(Scene scene);

    bool Update(Scene scene);

    bool Remove(Guid id);
}
