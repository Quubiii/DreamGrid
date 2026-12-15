using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;

namespace DreamGrid.Api.Infrastructure.Repositories;

public interface IAssetRepository
{
    IReadOnlyList<Asset> GetPage(
        int offset,
        int limit,
        string? search = null,
        AssetCategory? category = null,
        AssetSort sort = AssetSort.CreatedAt,
        bool descending = true,
        bool unusedOnly = false
    );
    
    IReadOnlyList<AssetStorageEntry> GetStorageEntries();

    Asset? GetById(Guid id);

    void Add(Asset asset);

    bool Update(Asset asset);
}