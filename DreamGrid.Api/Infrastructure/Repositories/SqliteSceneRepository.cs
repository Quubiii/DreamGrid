using System.Globalization;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;

namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed class SqliteSceneRepository : ISceneRepository
{
    private const string SceneColumns = """
        id,
        name,
        asset_id,
        presentation_mode,
        created_at
        """;

    private readonly DreamGridDatabase _database;

    public SqliteSceneRepository(DreamGridDatabase database)
    {
        _database = database;
    }

    public IReadOnlyList<Scene> GetAll()
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = $"""
            SELECT {SceneColumns}
            FROM scenes
            ORDER BY created_at ASC, id ASC;
            """;

        using var reader = command.ExecuteReader();

        var scenes = new List<Scene>();

        while (reader.Read())
        {
            scenes.Add(ReadScene(reader));
        }

        return scenes;
    }

    public Scene? GetById(Guid id)
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = $"""
            SELECT {SceneColumns}
            FROM scenes
            WHERE id = $id;
            """;

        command.Parameters.AddWithValue(
            "$id", id.ToString("N")
        );

        using var reader = command.ExecuteReader();

        return reader.Read()
            ? ReadScene(reader)
            : null;
    }

    public void Add(Scene scene)
    {
        ArgumentNullException.ThrowIfNull(scene);

        if (scene.FogOfWarEnabled ||
            scene.VisibilityZones.Count > 0)
        {
            throw new InvalidOperationException(
                "Fog-of-war persistence is not implemented yet."
            );
        }

        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            INSERT INTO scenes
            (
                id,
                name,
                asset_id,
                presentation_mode,
                created_at
            )
            VALUES
            (
                $id,
                $name,
                $assetId,
                $presentationMode,
                $createdAt
            );
            """;

        command.Parameters.AddWithValue(
            "$id", scene.Id.ToString("N")
        );

        command.Parameters.AddWithValue(
            "$name", scene.Name
        );

        command.Parameters.AddWithValue(
            "$assetId",
            (object?)scene.AssetId?.ToString("N") ?? DBNull.Value
        );

        command.Parameters.AddWithValue(
            "$presentationMode",
            (int)scene.PresentationMode
        );

        command.Parameters.AddWithValue(
            "$createdAt",
            scene.CreatedAt.ToUniversalTime().ToString(
                "O",
                CultureInfo.InvariantCulture
            )
        );

        command.ExecuteNonQuery();
    }

    public bool Remove(Guid id)
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            DELETE FROM scenes
            WHERE id = $id;
            """;

        command.Parameters.AddWithValue(
            "$id", id.ToString("N")
        );

        return command.ExecuteNonQuery() == 1;
    }

    // Helper methods

    private static Scene ReadScene(SqliteDataReader reader)
    {
        return new Scene(
            Guid.Parse(reader.GetString(0)),
            reader.GetString(1),
            reader.IsDBNull(2)
                ? null
                : Guid.Parse(reader.GetString(2)),
            (PresentationMode)reader.GetInt32(3),
            DateTimeOffset.Parse(
                reader.GetString(4),
                CultureInfo.InvariantCulture
            )
        );
    }
}