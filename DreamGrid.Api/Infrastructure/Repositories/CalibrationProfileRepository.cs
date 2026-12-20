using System.Text.Json;
using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Infrastructure.Persistence;

namespace DreamGrid.Api.Infrastructure.Repositories;

public sealed class CalibrationProfileRepository
{
    private readonly DreamGridDatabase _database;

    public CalibrationProfileRepository(
        DreamGridDatabase database)
    {
        _database = database;
    }

    public CalibrationProfileResponse? Get()
    {
        using var connection =
            _database.OpenConnection();

        using var command =
            connection.CreateCommand();

        command.CommandText = """
                              SELECT profile_json
                              FROM calibration_profile
                              WHERE id = 1;
                              """;

        var result = command.ExecuteScalar();

        return result is string json
            ? JsonSerializer
                .Deserialize<CalibrationProfileResponse>(json)
            : null;
    }

    public void Save(
        CalibrationProfileResponse profile)
    {
        using var connection =
            _database.OpenConnection();

        using var command =
            connection.CreateCommand();

        command.CommandText = """
                              INSERT INTO calibration_profile (
                                  id,
                                  profile_json
                              )
                              VALUES (1, $profile)
                              ON CONFLICT(id) DO UPDATE SET
                                  profile_json = excluded.profile_json;
                              """;

        command.Parameters.AddWithValue(
            "$profile",
            JsonSerializer.Serialize(profile)
        );

        command.ExecuteNonQuery();
    }

    public void Reset()
    {
        using var connection =
            _database.OpenConnection();

        using var command =
            connection.CreateCommand();

        command.CommandText = """
                              DELETE FROM calibration_profile
                              WHERE id = 1;
                              """;

        command.ExecuteNonQuery();
    }
}
