using System.Text.Json;
using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Contracts.Scenes;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Persistence;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using Microsoft.Data.Sqlite;


namespace DreamGrid.Api.Services;

public sealed class PresentationService
{
    private readonly DreamGridDatabase _database;
    private readonly ISceneRepository _sceneRepository;
    private readonly IAssetRepository _assetRepository;
    private readonly AssetStorage _storage;
    private readonly ILogger<PresentationService> _logger;

    public PresentationService(
        DreamGridDatabase database,
        ISceneRepository sceneRepository,
        IAssetRepository assetRepository,
        AssetStorage storage,
        ILogger<PresentationService> logger)
    {
        _database = database;
        _sceneRepository = sceneRepository;
        _assetRepository = assetRepository;
        _storage = storage;
        _logger = logger;
    }

    // Read operations

    public PresentationResponse GetState()
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT
                revision,
                is_blackout,
                snapshot_json
            FROM presentation_state
            WHERE id = 1;
            """;

        using var reader = command.ExecuteReader();

        if (!reader.Read())
        {
            throw new InvalidOperationException(
                "Presentation state is missing."
            );
        }

        var revision = reader.GetInt64(0);
        var isBlackout = reader.GetInt32(1) == 1;

        var scene = reader.IsDBNull(2)
            ? null
            : JsonSerializer.Deserialize<PublishedSceneResponse>(
                reader.GetString(2)
            ) ?? throw new InvalidOperationException(
                "Invalid presentation snapshot."
            );

        var mode = isBlackout
            ? "Blackout"
            : scene is not null
                ? "Scene"
                : "Welcome";

        return new PresentationResponse(
            revision,
            mode,
            scene
        );
    }

    public bool IsPublished(Guid sceneId)
    {
        return GetState().Scene?.SceneId == sceneId;
    }

    // Write operations

    public PresentationResponse? Publish(Guid sceneId)
    {
        var scene = _sceneRepository.GetById(sceneId);

        if (scene is null)
        {
            return null;
        }

        PresentationAssetResponse? assetResponse = null;

        if (scene.AssetId is Guid assetId)
        {
            var asset = _assetRepository.GetById(assetId);

            if (asset is null ||
                !File.Exists(_storage.GetOriginalPath(assetId)))
            {
                throw new FileNotFoundException(
                    "Presentation asset is unavailable."
                );
            }

            assetResponse = new PresentationAssetResponse(
                asset.Id,
                asset.Width,
                asset.Height
            );
        }

        var snapshot = new PublishedSceneResponse(
            scene.Id,
            scene.PresentationMode.ToString(),
            assetResponse,
            SceneConfigurationResponse.FromConfiguration(
                scene.Configuration,
                includeZoneNames: false
            )
        );

        var snapshotJson = JsonSerializer.Serialize(snapshot);

        var state = UpdateState(
            """
            UPDATE presentation_state
            SET
                scene_id = $sceneId,
                asset_id = $assetId,

                snapshot_json = COALESCE(
                    (
                        SELECT json_set(
                            $snapshot,
                            '$.Configuration.FogOfWar',
                            json(q.fog_json)
                        )
                        FROM game_session_scenes q
                        JOIN game_sessions s
                            ON s.id = q.session_id
                        WHERE s.status IN ('Running', 'Paused')
                            AND q.scene_id = $sceneId
                            AND q.fog_asset_id IS $assetId
                            AND q.fog_presentation_mode = $presentationMode
                            AND q.fog_json IS NOT NULL
                    ),
                    $snapshot
                ),

                revision = revision + 1
            WHERE id = 1;

            """,
            command =>
            {
                command.Parameters.AddWithValue(
                    "$sceneId",
                    scene.Id.ToString("N")
                );

                command.Parameters.AddWithValue(
                    "$assetId",
                    (object?)scene.AssetId?.ToString("N")
                        ?? DBNull.Value
                );

                command.Parameters.AddWithValue(
                    "$snapshot",
                    snapshotJson
                );

                command.Parameters.AddWithValue(
                    "$presentationMode",
                    scene.PresentationMode.ToString()
                );
            }
        );

        _logger.LogInformation(
            "Scene {SceneId} published at revision {Revision}.",
            scene.Id,
            state.Revision
        );

        return state;
    }

    public PresentationResponse? UpdateFogOfWar(
    Guid sceneId,
    long expectedRevision,
    FogOfWarMode? mode,
    Guid? zoneId,
    bool? isRevealed)
    {
        var state = GetState();

        if (
            state.Revision != expectedRevision ||
            state.Scene is not { } scene ||
            scene.SceneId != sceneId
        )
        {
            return null;
        }

        if (
            scene.PresentationMode is not (
                nameof(PresentationMode.Battlemap) or
                nameof(PresentationMode.WorldMap)
            )
        )
        {
            throw new ArgumentException(
                "Fog of war is not supported by this scene."
            );
        }

        var fog = scene.Configuration.FogOfWar
            ?? new FogOfWarResponse(
                nameof(FogOfWarMode.Disabled),
                Array.Empty<VisibilityZoneResponse>()
            );

        if (
            zoneId is Guid targetZoneId &&
            !fog.Zones.Any(zone => zone.Id == targetZoneId)
        )
        {
            throw new ArgumentException(
                "Visibility zone not found in the published scene."
            );
        }

        if (mode is FogOfWarMode requestedMode)
        {
            fog = fog with
            {
                Mode = requestedMode.ToString()
            };
        }

        if (isRevealed is bool revealed)
        {
            fog = fog with
            {
                Zones = fog.Zones
                    .Select(zone =>
                        zoneId is null || zone.Id == zoneId
                            ? zone with
                            {
                                IsRevealed = revealed
                            }
                            : zone
                    )
                    .ToArray()
            };
        }

        var snapshot = scene with
        {
            Configuration = scene.Configuration with
            {
                FogOfWar = fog
            }
        };

        var snapshotJson = JsonSerializer.Serialize(snapshot);

        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            UPDATE presentation_state
            SET
                snapshot_json = $snapshot,
                revision = revision + 1
            WHERE
                id = 1 AND
                scene_id = $sceneId AND
                revision = $expectedRevision;
            """;

        command.Parameters.AddWithValue(
            "$snapshot",
            snapshotJson
        );

        command.Parameters.AddWithValue(
            "$sceneId",
            sceneId.ToString("N")
        );

        command.Parameters.AddWithValue(
            "$expectedRevision",
            expectedRevision
        );

        if (command.ExecuteNonQuery() != 1)
        {
            return null;
        }

        var updatedState = state with
        {
            Revision = state.Revision + 1,
            Scene = snapshot
        };

        _logger.LogInformation(
            "Fog of war updated for scene {SceneId} at revision {Revision}.",
            sceneId,
            updatedState.Revision
        );

        return updatedState;
    }


    public PresentationResponse SetBlackout(bool enabled)
    {
        var state = UpdateState(
            """
            UPDATE presentation_state
            SET
                is_blackout = $enabled,
                revision = revision + 1
            WHERE id = 1;
            """,
            command =>
            {
                command.Parameters.AddWithValue(
                    "$enabled",
                    enabled ? 1 : 0
                );
            }
        );

        _logger.LogInformation(
            "Presentation blackout set to {Enabled}.",
            enabled
        );

        return state;
    }

    public PresentationResponse ShowWelcome()
    {
        var state = UpdateState(
            """
            UPDATE presentation_state
            SET
                scene_id = NULL,
                asset_id = NULL,
                snapshot_json = NULL,
                is_blackout = 0,
                revision = revision + 1
            WHERE id = 1;
            """
        );

        _logger.LogInformation(
            "Presentation returned to welcome screen."
        );

        return state;
    }

    // Helper methods

    private PresentationResponse UpdateState(
        string sql,
        Action<SqliteCommand>? bindParameters = null)
    {
        using (var connection = _database.OpenConnection())
        using (var command = connection.CreateCommand())
        {
            command.CommandText = sql;

            bindParameters?.Invoke(command);

            if (command.ExecuteNonQuery() != 1)
            {
                throw new InvalidOperationException(
                    "Unable to persist presentation state."
                );
            }
        }

        return GetState();
    }
}
