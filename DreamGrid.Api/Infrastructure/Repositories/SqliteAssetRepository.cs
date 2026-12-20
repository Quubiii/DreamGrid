using System.Globalization;
using System.Text;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;

namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed class SqliteAssetRepository : IAssetRepository
{
    private const int MaxPageSize = 100;

    private const string AssetColumns = """
        id,
        name,
        original_file_name,
        category,
        content_type,
        width,
        height,
        file_size,
        thumbnail_size,
        created_at
        """;

    private readonly DreamGridDatabase _database;

    public SqliteAssetRepository(DreamGridDatabase database)
    {
        _database = database;
    }

    public IReadOnlyList<Asset> GetPage(
        int offset,
        int limit,
        string? search = null,
        AssetCategory? category = null,
        AssetSort sort = AssetSort.CreatedAt,
        bool descending = true,
        bool unusedOnly = false)
    {
        offset = Math.Max(0, offset);

        limit = Math.Clamp(limit, 1, MaxPageSize);

        var sortColumn = sort switch
        {
            AssetSort.CreatedAt => "created_at",
            AssetSort.Name => "asset_fold(name)",
            AssetSort.Size => "(file_size + thumbnail_size)",

            _ => throw new ArgumentOutOfRangeException(nameof(sort))
        };

        var direction = descending ? "DESC" : "ASC";

        using var connection = _database.OpenConnection();

        connection.CreateFunction<string, string>(
            "asset_fold",
            FoldText,
            isDeterministic: true
        );

        using var command = connection.CreateCommand();

        command.CommandText = $"""
                               SELECT {AssetColumns}
                               FROM assets
                               WHERE
                                   ($search = '' OR
                                       instr(asset_fold(name), $search) > 0)
                                   AND
                                   ($category IS NULL OR category = $category)
                                   AND
                                   (
                                   $unusedOnly = 0 OR
                                   (
                                       NOT EXISTS
                                       (
                                           SELECT 1
                                           FROM scenes
                                           WHERE scenes.asset_id = assets.id
                                       )
                                       AND NOT EXISTS
                                       (
                                           SELECT 1
                                           FROM presentation_state
                                           WHERE presentation_state.asset_id = assets.id
                                       )
                                   )
                               )
                               ORDER BY {sortColumn} {direction}, id ASC
                               LIMIT $limit OFFSET $offset;
                               """;

        command.Parameters.AddWithValue(
            "$search",
            FoldText(search?.Trim() ?? string.Empty)
        );

        command.Parameters.AddWithValue(
            "$category",
            category.HasValue
                ? (object)(int)category.Value
                : DBNull.Value
        );

        command.Parameters.AddWithValue(
            "$unusedOnly",
            unusedOnly ? 1 : 0
        );

        command.Parameters.AddWithValue("$limit", limit);
        command.Parameters.AddWithValue("$offset", offset);

        using var reader = command.ExecuteReader();

        var assets = new List<Asset>(limit);

        while (reader.Read())
        {
            assets.Add(ReadAsset(reader));
        }

        return assets;
    }

    public Asset? GetById(Guid id)
    {
        using var connection = _database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = $"""
            SELECT {AssetColumns}
            FROM assets
            WHERE id = $id;
            """;

        command.Parameters.AddWithValue(
            "$id",
            id.ToString("N")
        );

        using var reader = command.ExecuteReader();

        return reader.Read()
            ? ReadAsset(reader)
            : null;
    }

    public void Add(Asset asset)
    {
        ArgumentNullException.ThrowIfNull(asset);

        using var connection = _database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = """
            INSERT INTO assets
            (
                id,
                name,
                original_file_name,
                category,
                content_type,
                width,
                height,
                file_size,
                thumbnail_size,
                created_at
            )
            VALUES
            (
                $id,
                $name,
                $originalFileName,
                $category,
                $contentType,
                $width,
                $height,
                $fileSize,
                $thumbnailSize,
                $createdAt
            );
            """;

        command.Parameters.AddWithValue(
            "$id", asset.Id.ToString("N")
        );

        command.Parameters.AddWithValue(
            "$name", asset.Name
        );

        command.Parameters.AddWithValue(
            "$originalFileName", asset.OriginalFileName
        );

        command.Parameters.AddWithValue(
            "$category", (int)asset.Category
        );

        command.Parameters.AddWithValue(
            "$contentType", asset.ContentType
        );

        command.Parameters.AddWithValue(
            "$width", asset.Width
        );

        command.Parameters.AddWithValue(
            "$height", asset.Height
        );

        command.Parameters.AddWithValue(
            "$fileSize", asset.FileSize
        );

        command.Parameters.AddWithValue(
            "$thumbnailSize", asset.ThumbnailSize
        );

        command.Parameters.AddWithValue(
            "$createdAt",
            asset.CreatedAt.ToUniversalTime().ToString(
                "O",
                CultureInfo.InvariantCulture
            )
        );

        command.ExecuteNonQuery();
    }

    public IReadOnlyList<AssetStorageEntry> GetStorageEntries()
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
                              SELECT id, file_size, thumbnail_size
                              FROM assets
                              ORDER BY id;
                              """;

        using var reader = command.ExecuteReader();

        var entries = new List<AssetStorageEntry>();

        while (reader.Read())
        {
            entries.Add(new AssetStorageEntry(
                Guid.Parse(reader.GetString(0)),
                reader.GetInt64(1),
                reader.GetInt64(2)
            ));
        }

        return entries;
    }

    private static Asset ReadAsset(SqliteDataReader reader)
    {
        return new Asset(
            Guid.Parse(reader.GetString(0)),
            reader.GetString(1),
            reader.GetString(2),
            (AssetCategory)reader.GetInt32(3),
            reader.GetString(4),
            reader.GetInt32(5),
            reader.GetInt32(6),
            reader.GetInt64(7),
            reader.GetInt64(8),
            DateTimeOffset.Parse(
                reader.GetString(9),
                CultureInfo.InvariantCulture
            )
        );
    }

    public bool Update(Asset asset)
    {
        ArgumentNullException.ThrowIfNull(asset);

        using var connection = _database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = """
                              UPDATE assets
                              SET
                                  name = $name,
                                  category = $category
                              WHERE id = $id;
                              """;

        command.Parameters.AddWithValue(
            "$id",
            asset.Id.ToString("N")
        );

        command.Parameters.AddWithValue(
            "$name",
            asset.Name
        );

        command.Parameters.AddWithValue(
            "$category",
            (int)asset.Category
        );

        return command.ExecuteNonQuery() == 1;
    }

    private static string FoldText(string value)
    {
        return value
            .Normalize(NormalizationForm.FormC)
            .ToUpperInvariant();
    }
}
