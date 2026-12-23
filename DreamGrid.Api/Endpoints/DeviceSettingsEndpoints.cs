using DreamGrid.Api.Security;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class DeviceSettingsEndpoints
{
    public sealed record UpdateDeviceSettingsRequest(
        string? Theme,
        int? NeonIntensity,
        bool? AnimationsEnabled,
        string? Language
    );

    public static IEndpointRouteBuilder MapDeviceSettingsEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/device")
            .WithTags("Device");

        group.MapGet("/settings", GetSettings)
            .RequireAuthorization(
                DeviceAccess.DisplayOrGmPolicy
            );

        group.MapPut("/settings", UpdateSettings)
            .RequireAuthorization();

        return app;
    }

    private static IResult GetSettings(
        DeviceSettingsService service)
    {
        return Results.Ok(service.Get());
    }

    private static IResult UpdateSettings(
        UpdateDeviceSettingsRequest request,
        DeviceSettingsService service)
    {
        if (request.Theme is not (
            "overdrive" or "blackout" or "cloud"))
        {
            return Results.BadRequest(new
            {
                Error = "Unsupported device theme."
            });
        }

        if (request.NeonIntensity is not int intensity ||
            intensity is < 0 or > 100)
        {
            return Results.BadRequest(new
            {
                Error = "Neon intensity must be between 0 and 100."
            });
        }

        if (request.AnimationsEnabled is not bool animations)
        {
            return Results.BadRequest(new
            {
                Error = "Animation preference is required."
            });
        }

        if (request.Language is not ("pl" or "en"))
        {
            return Results.BadRequest(new
            {
                Error = "Unsupported device language."
            });
        }

        var settings = new DeviceSettings(
            request.Theme,
            intensity,
            animations,
            request.Language
        );

        return Results.Ok(service.Update(settings));
    }
}
