using System.Globalization;
using System.Text.Json;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;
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
        created_at,
        offset_x,
        offset_y,
        scale,
        rotation_degrees,
        fit_mode,
        background_color,
        frame_color,
        frame_width,
        gm_notes,
        grid_json,
        fog_json
        """;

    private readonly DreamGridDatabase _database;

    public SqliteSceneRepository(DreamGridDatabase database)
    {
        _database = database;
    }

    // Read operations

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

    // Write operations

    public void Add(Scene scene)
    {
        ArgumentNullException.ThrowIfNull(scene);

        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = $"""
            INSERT INTO scenes ({SceneColumns})
            VALUES
            (
                $id,
                $name,
                $assetId,
                $presentationMode,
                $createdAt,
                $offsetX,
                $offsetY,
                $scale,
                $rotationDegrees,
                $fitMode,
                $backgroundColor,
                $frameColor,
                $frameWidth,
                $gmNotes,
                $gridJson,
                $fogJson
            );
            """;

        BindSceneParameters(command, scene);

        command.Parameters.AddWithValue(
            "$createdAt",
            scene.CreatedAt.ToUniversalTime().ToString(
                "O",
                CultureInfo.InvariantCulture
            )
        );

        command.ExecuteNonQuery();
    }

    public bool Update(Scene scene)
    {
        ArgumentNullException.ThrowIfNull(scene);

        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            UPDATE scenes
            SET
                name = $name,
                asset_id = $assetId,
                presentation_mode = $presentationMode,
                offset_x = $offsetX,
                offset_y = $offsetY,
                scale = $scale,
                rotation_degrees = $rotationDegrees,
                fit_mode = $fitMode,
                background_color = $backgroundColor,
                frame_color = $frameColor,
                frame_width = $frameWidth,
                gm_notes = $gmNotes,
                grid_json = $gridJson,
                fog_json = $fogJson
            WHERE id = $id;
            """;

        BindSceneParameters(command, scene);

        return command.ExecuteNonQuery() == 1;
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

    private static void BindSceneParameters(
        SqliteCommand command,
        Scene scene)
    {
        var configuration = scene.Configuration;
        var transform = configuration.Transform;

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
            "$presentationMode", (int)scene.PresentationMode
        );

        command.Parameters.AddWithValue(
            "$offsetX", transform.OffsetX
        );

        command.Parameters.AddWithValue(
            "$offsetY", transform.OffsetY
        );

        command.Parameters.AddWithValue(
            "$scale", transform.Scale
        );

        command.Parameters.AddWithValue(
            "$rotationDegrees", transform.RotationDegrees
        );

        command.Parameters.AddWithValue(
            "$fitMode", (int)transform.FitMode
        );

        command.Parameters.AddWithValue(
            "$backgroundColor",
            (object?)configuration.BackgroundColor ?? DBNull.Value
        );

        command.Parameters.AddWithValue(
            "$frameColor",
            (object?)configuration.FrameColor ?? DBNull.Value
        );

        command.Parameters.AddWithValue(
            "$frameWidth",
            (object?)configuration.FrameWidth ?? DBNull.Value
        );

        command.Parameters.AddWithValue(
            "$gmNotes", scene.GmNotes
        );

        command.Parameters.AddWithValue(
            "$gridJson",
            JsonSerializer.Serialize(configuration.Grid)
        );

        command.Parameters.AddWithValue(
            "$fogJson",
            JsonSerializer.Serialize(configuration.FogOfWar)
        );
    }

    private static Scene ReadScene(SqliteDataReader reader)
    {
        var scene = new Scene(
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

        var transform = new ContentTransform(
            reader.GetDouble(5),
            reader.GetDouble(6),
            reader.GetDouble(7),
            reader.GetDouble(8),
            (ContentFitMode)reader.GetInt32(9)
        );

        var grid = reader.IsDBNull(14)
            ? GridConfiguration.Default
            : JsonSerializer.Deserialize<GridConfiguration>(
                reader.GetString(14)
            ) ?? throw new InvalidOperationException(
                "Invalid grid configuration."
            );

        var fogOfWar = reader.IsDBNull(15)
            ? FogOfWarConfiguration.Default
            : JsonSerializer.Deserialize<FogOfWarConfiguration>(
                reader.GetString(15)
            ) ?? throw new InvalidOperationException(
                "Invalid fog-of-war configuration."
            );

        var configuration = new SceneConfiguration(
            transform,
            reader.IsDBNull(10)
                ? null
                : reader.GetString(10),
            reader.IsDBNull(11)
                ? null
                : reader.GetString(11),
            reader.IsDBNull(12)
                ? null
                : reader.GetDouble(12),
            grid,
            fogOfWar
        );

        scene.Configure(configuration);
        scene.UpdateGmNotes(reader.GetString(13));

        return scene;
    }
}
