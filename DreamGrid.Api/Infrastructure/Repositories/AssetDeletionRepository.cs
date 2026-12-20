using DreamGrid.Api.Contracts.Assets;
using DreamGrid.Api.Infrastructure.Persistence;

namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed class AssetDeletionRepository
{
    private readonly DreamGridDatabase _database;

    public AssetDeletionRepository(
        DreamGridDatabase database)
    {
        _database = database;
    }

    // Read operations

    public IReadOnlyList<AssetSceneReference> GetReferences(
        Guid assetId)
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
                              SELECT id, name
                              FROM scenes
                              WHERE asset_id = $assetId
                                  OR id IN
                                  (
                                      SELECT scene_id
                                      FROM presentation_state
                                      WHERE asset_id = $assetId
                                  )
                              ORDER BY created_at ASC, id ASC;
                              """;

        command.Parameters.AddWithValue(
            "$assetId",
            assetId.ToString("N")
        );

        using var reader = command.ExecuteReader();

        var references = new List<AssetSceneReference>();

        while (reader.Read())
        {
            references.Add(new AssetSceneReference(
                Guid.Parse(reader.GetString(0)),
                reader.GetString(1)
            ));
        }

        return references;
    }

    public IReadOnlyList<Guid> GetPendingIds()
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT asset_id
            FROM pending_asset_deletions
            ORDER BY asset_id;
            """;

        using var reader = command.ExecuteReader();

        var ids = new List<Guid>();

        while (reader.Read())
        {
            ids.Add(Guid.Parse(reader.GetString(0)));
        }

        return ids;
    }

    // Write operations

    public bool Schedule(IReadOnlyList<Guid> ids)
    {
        if (ids.Count == 0)
        {
            throw new ArgumentException(
                "At least one asset is required.",
                nameof(ids)
            );
        }

        using var connection = _database.OpenConnection();
        using var transaction = connection.BeginTransaction();

        using var scheduleCommand = connection.CreateCommand();

        scheduleCommand.Transaction = transaction;

        scheduleCommand.CommandText = """
                                      INSERT INTO pending_asset_deletions (asset_id)
                                      SELECT id
                                      FROM assets
                                      WHERE id = $id
                                          AND NOT EXISTS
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
                                          );
                                      """;

        var scheduleId = scheduleCommand.Parameters.AddWithValue(
            "$id",
            string.Empty
        );

        using var deleteCommand = connection.CreateCommand();

        deleteCommand.Transaction = transaction;

        deleteCommand.CommandText = """
            DELETE FROM assets
            WHERE id = $id;
            """;

        var deleteId = deleteCommand.Parameters.AddWithValue(
            "$id",
            string.Empty
        );

        foreach (var id in ids)
        {
            var value = id.ToString("N");

            scheduleId.Value = value;
            deleteId.Value = value;

            if (scheduleCommand.ExecuteNonQuery() != 1)
            {
                transaction.Rollback();

                return false;
            }

            if (deleteCommand.ExecuteNonQuery() != 1)
            {
                transaction.Rollback();

                return false;
            }
        }

        transaction.Commit();

        return true;
    }

    public void Complete(Guid id)
    {
        using var connection = _database.OpenConnection();
        using var command = connection.CreateCommand();

        command.CommandText = """
            DELETE FROM pending_asset_deletions
            WHERE asset_id = $id;
            """;

        command.Parameters.AddWithValue(
            "$id",
            id.ToString("N")
        );

        command.ExecuteNonQuery();
    }
}
