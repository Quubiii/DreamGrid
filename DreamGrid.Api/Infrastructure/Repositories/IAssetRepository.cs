using DreamGrid.Api.Domain.Entities;

namespace DreamGrid.Api.Infrastructure.Repositories;

public interface IAssetRepository
{
    IReadOnlyList<Asset> GetPage(int offset, int limit);

    Asset? GetById(Guid id);

    void Add(Asset asset);
}