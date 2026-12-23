using DreamGrid.Api.Infrastructure.Storage;
using Microsoft.Data.Sqlite;

namespace DreamGrid.Api.Infrastructure.Persistence;

public sealed class DreamGridDatabase
{
    private const int SchemaVersion = 10;

    private readonly string _connectionString;

    public DreamGridDatabase(AssetStorage storage)
        : this(
            Path.Combine(storage.RootPath, "dreamgrid.db"),
            pooling: true)
    {
    }

    internal DreamGridDatabase(string databasePath, bool pooling)
    {
        _connectionString = new SqliteConnectionStringBuilder
        {
            DataSource = databasePath,
            Mode = SqliteOpenMode.ReadWriteCreate,
            ForeignKeys = true,
            Pooling = pooling,
            DefaultTimeout = 5
        }.ToString();
    }

    public SqliteConnection OpenConnection()
    {
        var connection = new SqliteConnection(
            _connectionString
        );

        try
        {
            connection.Open();

            using var command = connection.CreateCommand();

            command.CommandText = "PRAGMA synchronous = FULL;";

            command.ExecuteNonQuery();

            return connection;
        }
        catch
        {
            connection.Dispose();
            throw;
        }
    }

    public void Initialize()
    {
        using var connection = OpenConnection();

        using (var command = connection.CreateCommand())
        {
            command.CommandText = "PRAGMA journal_mode = WAL;";

            var journalMode = command.ExecuteScalar() as string;

            if (!string.Equals(
                    journalMode,
                    "wal",
                    StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    "Failed to enable SQLite WAL mode."
                );
            }
        }

        using var transaction = connection.BeginTransaction();

        using var schemaCommand = connection.CreateCommand();

        schemaCommand.Transaction = transaction;

        schemaCommand.CommandText = "PRAGMA user_version;";

        var currentVersion = Convert.ToInt32(
            schemaCommand.ExecuteScalar()
        );

        if (currentVersion == 0)
        {
            schemaCommand.CommandText = """
                CREATE TABLE assets
                (
                    id TEXT PRIMARY KEY NOT NULL,
                    name TEXT NOT NULL,
                    original_file_name TEXT NOT NULL,

                    category INTEGER NOT NULL
                        CHECK (category BETWEEN 0 AND 4),

                    content_type TEXT NOT NULL
                        CHECK (content_type IN (
                            'image/png',
                            'image/jpeg',
                            'image/webp'
                        )),

                    width INTEGER NOT NULL
                        CHECK (width > 0),

                    height INTEGER NOT NULL
                        CHECK (height > 0),

                    file_size INTEGER NOT NULL
                        CHECK (file_size > 0),

                    thumbnail_size INTEGER NOT NULL
                        CHECK (thumbnail_size > 0),

                    created_at TEXT NOT NULL
                );

                CREATE INDEX idx_assets_created_at
                ON assets(created_at DESC, id ASC);

                PRAGMA user_version = 1;
                """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1)
        {
            schemaCommand.CommandText = """
                                        CREATE TABLE scenes
                                        (
                                            id TEXT PRIMARY KEY NOT NULL,

                                            name TEXT NOT NULL
                                                CHECK (length(trim(name)) BETWEEN 1 AND 120),

                                            asset_id TEXT NULL
                                                REFERENCES assets(id) ON DELETE RESTRICT,

                                            presentation_mode INTEGER NOT NULL
                                                CHECK (presentation_mode BETWEEN 0 AND 4),

                                            created_at TEXT NOT NULL,

                                            CHECK (
                                                presentation_mode = 4 OR asset_id IS NOT NULL
                                            )
                                        );

                                        CREATE INDEX idx_scenes_asset_id
                                        ON scenes(asset_id);

                                        CREATE INDEX idx_scenes_created_at
                                        ON scenes(created_at ASC, id ASC);

                                        PRAGMA user_version = 2;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2)
        {
            schemaCommand.CommandText = """
                                        ALTER TABLE scenes
                                        ADD COLUMN offset_x REAL NOT NULL DEFAULT 0
                                            CHECK (offset_x BETWEEN -10 AND 10);

                                        ALTER TABLE scenes
                                        ADD COLUMN offset_y REAL NOT NULL DEFAULT 0
                                            CHECK (offset_y BETWEEN -10 AND 10);

                                        ALTER TABLE scenes
                                        ADD COLUMN scale REAL NOT NULL DEFAULT 1
                                            CHECK (scale BETWEEN 0.05 AND 20);

                                        ALTER TABLE scenes
                                        ADD COLUMN rotation_degrees REAL NOT NULL DEFAULT 0
                                            CHECK (rotation_degrees BETWEEN -180 AND 180);

                                        ALTER TABLE scenes
                                        ADD COLUMN fit_mode INTEGER NOT NULL DEFAULT 0
                                            CHECK (fit_mode BETWEEN 0 AND 2);

                                        ALTER TABLE scenes
                                        ADD COLUMN background_color TEXT NULL;

                                        ALTER TABLE scenes
                                        ADD COLUMN frame_color TEXT NULL;

                                        ALTER TABLE scenes
                                        ADD COLUMN frame_width REAL NULL
                                            CHECK (frame_width BETWEEN 0 AND 0.1);

                                        ALTER TABLE scenes
                                        ADD COLUMN gm_notes TEXT NOT NULL DEFAULT ''
                                            CHECK (length(gm_notes) <= 10000);

                                        PRAGMA user_version = 3;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2 or 3)
        {
            schemaCommand.CommandText = """
                                        CREATE TABLE pending_asset_deletions
                                        (
                                            asset_id TEXT PRIMARY KEY NOT NULL
                                        );

                                        PRAGMA user_version = 4;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2 or 3 or 4)
        {
            schemaCommand.CommandText = """
                                        CREATE TABLE presentation_state
                                        (
                                            id INTEGER PRIMARY KEY
                                                CHECK (id = 1),

                                            revision INTEGER NOT NULL DEFAULT 0
                                                CHECK (revision >= 0),

                                            is_blackout INTEGER NOT NULL DEFAULT 0
                                                CHECK (is_blackout IN (0, 1)),

                                            scene_id TEXT NULL
                                                REFERENCES scenes(id) ON DELETE RESTRICT,

                                            asset_id TEXT NULL
                                                REFERENCES assets(id) ON DELETE RESTRICT,

                                            snapshot_json TEXT NULL,

                                            CHECK (
                                                (
                                                    scene_id IS NULL
                                                    AND asset_id IS NULL
                                                    AND snapshot_json IS NULL
                                                )
                                                OR
                                                (
                                                    scene_id IS NOT NULL
                                                    AND snapshot_json IS NOT NULL
                                                )
                                            )
                                        );

                                        INSERT INTO presentation_state (id)
                                        VALUES (1);

                                        PRAGMA user_version = 5;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2 or 3 or 4 or 5)
        {
            schemaCommand.CommandText = """
                                        ALTER TABLE scenes
                                        ADD COLUMN grid_json TEXT NULL;

                                        PRAGMA user_version = 6;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2 or 3 or 4 or 5 or 6)
        {
            schemaCommand.CommandText = """
                                        CREATE TABLE calibration_profile
                                        (
                                            id INTEGER PRIMARY KEY CHECK (id = 1),
                                            profile_json TEXT NOT NULL
                                        );

                                        PRAGMA user_version = 7;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is 0 or 1 or 2 or 3 or 4 or 5 or 6 or 7)
        {
            schemaCommand.CommandText = """
                                        ALTER TABLE scenes
                                        ADD COLUMN fog_json TEXT NULL;

                                        PRAGMA user_version = 8;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        if (currentVersion is >= 0 and <= 8)
        {
            schemaCommand.CommandText = """
        CREATE TABLE game_sessions
        (
            id TEXT PRIMARY KEY NOT NULL,

            name TEXT NOT NULL
                CHECK (length(trim(name)) BETWEEN 1 AND 120),

            status TEXT NOT NULL
                CHECK (status IN (
                    'Draft',
                    'Running',
                    'Paused',
                    'Ended'
                )),

            created_at TEXT NOT NULL
        );

        CREATE UNIQUE INDEX idx_game_sessions_open
        ON game_sessions ((1))
        WHERE status IN ('Running', 'Paused');

        CREATE TABLE game_session_scenes
        (
            session_id TEXT NOT NULL
                REFERENCES game_sessions(id) ON DELETE CASCADE,

            scene_id TEXT NOT NULL
                REFERENCES scenes(id) ON DELETE RESTRICT,

            position INTEGER NOT NULL
                CHECK (position >= 0),

            fog_json TEXT NULL,
            fog_asset_id TEXT NULL,
            fog_presentation_mode TEXT NULL,

            PRIMARY KEY (session_id, scene_id)
        );

        CREATE INDEX idx_game_session_scenes_scene
        ON game_session_scenes(scene_id);

        CREATE TRIGGER save_session_fog
        AFTER UPDATE OF snapshot_json ON presentation_state
        WHEN NEW.scene_id IS NOT NULL
            AND NEW.snapshot_json IS NOT NULL
        BEGIN
            INSERT INTO game_session_scenes
            (
                session_id,
                scene_id,
                position,
                fog_json,
                fog_asset_id,
                fog_presentation_mode
            )
            SELECT
                s.id,
                NEW.scene_id,
                COALESCE(
                    (
                        SELECT MAX(q.position) + 1
                        FROM game_session_scenes q
                        WHERE q.session_id = s.id
                    ),
                    0
                ),
                json_extract(
                    NEW.snapshot_json,
                    '$.Configuration.FogOfWar'
                ),
                NEW.asset_id,
                json_extract(
                    NEW.snapshot_json,
                    '$.PresentationMode'
                )
            FROM game_sessions s
            WHERE s.status IN ('Running', 'Paused')
            ON CONFLICT(session_id, scene_id)
            DO UPDATE SET
                fog_json = excluded.fog_json,
                fog_asset_id = excluded.fog_asset_id,
                fog_presentation_mode =
                    excluded.fog_presentation_mode;
        END;

        PRAGMA user_version = 9;
        """;

            schemaCommand.ExecuteNonQuery();
        }

        if (currentVersion is >= 0 and <= 9)
        {
            schemaCommand.CommandText = """
                                        CREATE TABLE device_settings
                                        (
                                            id INTEGER PRIMARY KEY
                                                CHECK (id = 1),

                                            theme TEXT NOT NULL DEFAULT 'overdrive'
                                                CHECK (theme IN (
                                                    'overdrive',
                                                    'blackout',
                                                    'cloud'
                                                )),

                                            neon_intensity INTEGER NOT NULL DEFAULT 100
                                                CHECK (neon_intensity BETWEEN 0 AND 100),

                                            animations_enabled INTEGER NOT NULL DEFAULT 1
                                                CHECK (animations_enabled IN (0, 1)),

                                            language TEXT NOT NULL DEFAULT 'pl'
                                                CHECK (language IN ('pl', 'en'))
                                        );

                                        INSERT INTO device_settings (id)
                                        VALUES (1);

                                        PRAGMA user_version = 10;
                                        """;

            schemaCommand.ExecuteNonQuery();
        }
        else if (currentVersion != SchemaVersion)
        {
            throw new InvalidOperationException(
                $"Unsupported database schema version: {currentVersion}."
            );
        }


        transaction.Commit();
    }
}
