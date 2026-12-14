using System.Globalization;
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

    public IReadOnlyList<Asset> GetPage(int offset, int limit)
    {
        offset = Math.Max(0, offset);

        limit = Math.Clamp(limit, 1, MaxPageSize);

        using var connection = _database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = $"""
            SELECT {AssetColumns}
            FROM assets
            ORDER BY created_at DESC, id ASC
            LIMIT $limit OFFSET $offset;
            """;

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
}