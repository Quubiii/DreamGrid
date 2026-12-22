using DreamGrid.Api.Contracts.Sessions;
using DreamGrid.Api.Infrastructure.Persistence;
using Microsoft.Data.Sqlite;

namespace DreamGrid.Api.Services;

public sealed class GameSessionService
{
    private readonly DreamGridDatabase _database;

    public GameSessionService(DreamGridDatabase database)
    {
        _database = database;
    }

    // Read operations

    public IReadOnlyList<GameSessionResponse> GetAll()
    {
        using var connection = _database.OpenConnection();

        using var command = CreateCommand(
            connection,
            null,
            """
            SELECT
                s.id,
                s.name,
                s.status,
                s.created_at,
                q.scene_id
            FROM game_sessions s
            LEFT JOIN game_session_scenes q
                ON q.session_id = s.id
            ORDER BY
                s.created_at DESC,
                s.id,
                q.position,
                q.scene_id;
            """
        );

        using var reader = command.ExecuteReader();

        var sessions = new Dictionary<
            Guid,
            (GameSessionResponse Session, List<Guid> Queue)
        >();

        while (reader.Read())
        {
            var id = Guid.Parse(reader.GetString(0));

            if (!sessions.TryGetValue(id, out var item))
            {
                var queue = new List<Guid>();

                item = (
                    new GameSessionResponse(
                        id,
                        reader.GetString(1),
                        reader.GetString(2),
                        reader.GetString(3),
                        queue
                    ),
                    queue
                );

                sessions.Add(id, item);
            }

            if (!reader.IsDBNull(4))
            {
                item.Queue.Add(
                    Guid.Parse(reader.GetString(4))
                );
            }
        }

        return sessions.Values
            .Select(item => item.Session)
            .ToArray();
    }

    // Write operations

    public Guid Create(string? name)
    {
        name = name?.Trim();

        if (string.IsNullOrWhiteSpace(name) ||
            name.Length > 120)
        {
            throw new ArgumentException(
                "Invalid session name."
            );
        }

        var id = Guid.NewGuid();

        Write((connection, transaction) =>
        {
            using var command = CreateCommand(
                connection,
                transaction,
                """
                INSERT INTO game_sessions
                (
                    id,
                    name,
                    status,
                    created_at
                )
                VALUES
                (
                    $id,
                    $name,
                    'Draft',
                    $createdAt
                );
                """,
                ("$id", id.ToString("N")),
                ("$name", name),
                ("$createdAt",
                    DateTimeOffset.UtcNow.ToString("O"))
            );

            command.ExecuteNonQuery();
        });

        return id;
    }

    public void ChangeStatus(
        Guid id,
        string action)
    {
        Write((connection, transaction) =>
        {
            var status = GetStatus(
                connection,
                transaction,
                id
            );

            var nextStatus = (status, action) switch
            {
                ("Draft", "start") => "Running",
                ("Running", "pause") => "Paused",
                ("Paused", "resume") => "Running",
                ("Running" or "Paused", "end") => "Ended",

                _ => throw new InvalidOperationException(
                    "Invalid session status transition."
                )
            };

            if (action == "start")
            {
                using var check = CreateCommand(
                    connection,
                    transaction,
                    """
                    SELECT EXISTS
                    (
                        SELECT 1
                        FROM game_sessions
                        WHERE status IN (
                            'Running',
                            'Paused'
                        )
                    );
                    """
                );

                if (Convert.ToInt32(
                        check.ExecuteScalar()) == 1)
                {
                    throw new InvalidOperationException(
                        "Another game session is already active."
                    );
                }

                ClearPresentation(
                    connection,
                    transaction
                );
            }

            using var command = CreateCommand(
                connection,
                transaction,
                """
                UPDATE game_sessions
                SET status = $status
                WHERE id = $id;
                """,
                ("$status", nextStatus),
                ("$id", id.ToString("N"))
            );

            command.ExecuteNonQuery();

            if (action == "end")
            {
                ClearPresentation(
                    connection,
                    transaction
                );
            }
        });
    }

    public void UpdateQueue(
        Guid sessionId,
        Guid sceneId,
        string action)
    {
        if (sceneId == Guid.Empty)
        {
            throw new ArgumentException(
                "Invalid scene ID."
            );
        }

        if (action is not (
            "add" or "remove" or "up" or "down"))
        {
            throw new ArgumentException(
                "Invalid queue operation."
            );
        }

        Write((connection, transaction) =>
        {
            var status = GetStatus(
                connection,
                transaction,
                sessionId
            );

            if (status == "Ended")
            {
                throw new InvalidOperationException(
                    "An ended session cannot be modified."
                );
            }

            var session = sessionId.ToString("N");
            var scene = sceneId.ToString("N");

            var queue = new List<string>();

            using (var read = CreateCommand(
                connection,
                transaction,
                """
                SELECT scene_id
                FROM game_session_scenes
                WHERE session_id = $session
                ORDER BY position, scene_id;
                """,
                ("$session", session)))
            using (var reader = read.ExecuteReader())
            {
                while (reader.Read())
                {
                    queue.Add(reader.GetString(0));
                }
            }

            var index = queue.IndexOf(scene);

            if (action == "add")
            {
                if (index >= 0)
                {
                    throw new InvalidOperationException(
                        "Scene is already in the queue."
                    );
                }

                using var exists = CreateCommand(
                    connection,
                    transaction,
                    """
                    SELECT EXISTS
                    (
                        SELECT 1
                        FROM scenes
                        WHERE id = $scene
                    );
                    """,
                    ("$scene", scene)
                );

                if (Convert.ToInt32(
                        exists.ExecuteScalar()) == 0)
                {
                    throw new KeyNotFoundException(
                        "Scene not found."
                    );
                }

                using var insert = CreateCommand(
                    connection,
                    transaction,
                    """
                    INSERT INTO game_session_scenes
                    (
                        session_id,
                        scene_id,
                        position
                    )
                    VALUES
                    (
                        $session,
                        $scene,
                        $position
                    );
                    """,
                    ("$session", session),
                    ("$scene", scene),
                    ("$position", queue.Count)
                );

                insert.ExecuteNonQuery();

                queue.Add(scene);
            }
            else
            {
                if (index < 0)
                {
                    throw new KeyNotFoundException(
                        "Scene not found in the queue."
                    );
                }

                if (action == "remove")
                {
                    if (status is "Running" or "Paused")
                    {
                        using var current = CreateCommand(
                            connection,
                            transaction,
                            """
                            SELECT scene_id
                            FROM presentation_state
                            WHERE id = 1;
                            """
                        );

                        if (Equals(
                                current.ExecuteScalar(),
                                scene))
                        {
                            throw new InvalidOperationException(
                                "The published scene cannot be removed."
                            );
                        }
                    }

                    using var delete = CreateCommand(
                        connection,
                        transaction,
                        """
                        DELETE FROM game_session_scenes
                        WHERE session_id = $session
                            AND scene_id = $scene;
                        """,
                        ("$session", session),
                        ("$scene", scene)
                    );

                    delete.ExecuteNonQuery();

                    queue.RemoveAt(index);
                }
                else
                {
                    var target = action == "up"
                        ? index - 1
                        : index + 1;

                    if (target >= 0 &&
                        target < queue.Count)
                    {
                        (queue[index], queue[target]) =
                            (queue[target], queue[index]);
                    }
                }
            }

            using var update = CreateCommand(
                connection,
                transaction,
                """
                UPDATE game_session_scenes
                SET position = $position
                WHERE session_id = $session
                    AND scene_id = $scene;
                """,
                ("$session", session),
                ("$scene", string.Empty),
                ("$position", 0)
            );

            for (var i = 0; i < queue.Count; i++)
            {
                update.Parameters["$scene"].Value = queue[i];
                update.Parameters["$position"].Value = i;

                update.ExecuteNonQuery();
            }
        });
    }

    public void Delete(Guid id)
    {
        Write((connection, transaction) =>
        {
            var status = GetStatus(
                connection,
                transaction,
                id
            );

            if (status is "Running" or "Paused")
            {
                throw new InvalidOperationException(
                    "An unfinished session cannot be deleted."
                );
            }

            using var command = CreateCommand(
                connection,
                transaction,
                """
                DELETE FROM game_sessions
                WHERE id = $id;
                """,
                ("$id", id.ToString("N"))
            );

            command.ExecuteNonQuery();
        });
    }

    // Helpers

    private void Write(
        Action<SqliteConnection, SqliteTransaction> action)
    {
        using var connection = _database.OpenConnection();
        using var transaction = connection.BeginTransaction();

        action(connection, transaction);

        transaction.Commit();
    }

    private static string GetStatus(
        SqliteConnection connection,
        SqliteTransaction transaction,
        Guid id)
    {
        using var command = CreateCommand(
            connection,
            transaction,
            """
            SELECT status
            FROM game_sessions
            WHERE id = $id;
            """,
            ("$id", id.ToString("N"))
        );

        return command.ExecuteScalar() as string
            ?? throw new KeyNotFoundException(
                "Game session not found."
            );
    }

    private static void ClearPresentation(
        SqliteConnection connection,
        SqliteTransaction transaction)
    {
        using var command = CreateCommand(
            connection,
            transaction,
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

        command.ExecuteNonQuery();
    }

    private static SqliteCommand CreateCommand(
        SqliteConnection connection,
        SqliteTransaction? transaction,
        string sql,
        params (string Name, object Value)[] parameters)
    {
        var command = connection.CreateCommand();

        command.Transaction = transaction;
        command.CommandText = sql;

        foreach (var parameter in parameters)
        {
            command.Parameters.AddWithValue(
                parameter.Name,
                parameter.Value
            );
        }

        return command;
    }
}
