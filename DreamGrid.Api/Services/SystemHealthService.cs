using DreamGrid.Api.Contracts.System;
using DreamGrid.Api.Infrastructure.Persistence;
using DreamGrid.Api.Infrastructure.Storage;
using Microsoft.Data.Sqlite;

namespace DreamGrid.Api.Services;

public sealed class SystemHealthService(
    DreamGridDatabase database,
    AssetStorage storage,
    ILogger<SystemHealthService> logger)
{
    public HealthResponse GetHealth()
    {
        var databaseReady = CheckDatabase();
        var storageReady = CheckStorage();

        var checks = new HealthChecksResponse(
            Api: true,
            Database: databaseReady,
            Storage: storageReady
        );

        return new HealthResponse(
            Name: "DREAM//GRID",
            Status: databaseReady && storageReady
                ? "Online"
                : "Degraded",
            Version: "0.1.0",
            Checks: checks
        );
    }

    private bool CheckDatabase()
    {
        var databasePath = Path.Combine(
            storage.RootPath,
            "dreamgrid.db"
        );

        if (!File.Exists(databasePath))
        {
            return false;
        }

        try
        {
            using var connection = database.OpenConnection();

            using var command = connection.CreateCommand();

            command.CommandTimeout = 2;

            command.CommandText = """
                SELECT COUNT(*)
                FROM sqlite_schema
                WHERE type = 'table'
                  AND name IN (
                      'assets',
                      'scenes',
                      'pending_asset_deletions'
                  );
                """;

            return Convert.ToInt32(
                command.ExecuteScalar()
            ) == 3;
        }
        catch (Exception exception)
            when (exception is SqliteException
                or IOException
                or UnauthorizedAccessException)
        {
            logger.LogDebug(
                exception,
                "Database health check failed."
            );

            return false;
        }
    }

    private bool CheckStorage()
    {
        return Directory.Exists(storage.RootPath)
            && Directory.Exists(storage.AssetsPath)
            && Directory.Exists(storage.TemporaryPath);
    }
}
