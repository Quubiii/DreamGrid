using DreamGrid.Api.Infrastructure.Persistence;

namespace DreamGrid.Api.Services;

public sealed record DeviceSettings(
    string Theme,
    int NeonIntensity,
    bool AnimationsEnabled,
    string Language
);

public sealed class DeviceSettingsService(
    DreamGridDatabase database)
{
    public DeviceSettings Get()
    {
        using var connection = database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = """
            SELECT
                theme,
                neon_intensity,
                animations_enabled,
                language
            FROM device_settings
            WHERE id = 1;
            """;

        using var reader = command.ExecuteReader();

        if (!reader.Read())
        {
            throw new InvalidOperationException(
                "Device settings are missing."
            );
        }

        return new DeviceSettings(
            reader.GetString(0),
            reader.GetInt32(1),
            reader.GetInt64(2) != 0,
            reader.GetString(3)
        );
    }

    public DeviceSettings Update(DeviceSettings settings)
    {
        using var connection = database.OpenConnection();

        using var command = connection.CreateCommand();

        command.CommandText = """
            UPDATE device_settings
            SET
                theme = $theme,
                neon_intensity = $intensity,
                animations_enabled = $animations,
                language = $language
            WHERE id = 1;
            """;

        command.Parameters.AddWithValue(
            "$theme",
            settings.Theme
        );

        command.Parameters.AddWithValue(
            "$intensity",
            settings.NeonIntensity
        );

        command.Parameters.AddWithValue(
            "$animations",
            settings.AnimationsEnabled ? 1 : 0
        );

        command.Parameters.AddWithValue(
            "$language",
            settings.Language
        );

        if (command.ExecuteNonQuery() != 1)
        {
            throw new InvalidOperationException(
                "Unable to update device settings."
            );
        }

        return settings;
    }
}
