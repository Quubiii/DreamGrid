using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;


namespace DreamGrid.Api.Endpoints;

public static class PresentationEndpoints
{
    public static IEndpointRouteBuilder MapPresentationEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/presentation")
            .WithTags("Presentation");

        group.MapGet("/", GetState)
            .RequireAuthorization(
                DeviceAccess.DisplayOrGmPolicy
            );

        group.MapPost("/publish/{sceneId:guid}", Publish)
            .RequireRateLimiting("asset-upload");

        group.MapPatch("/fog-of-war", UpdateFogOfWar)
            .RequireRateLimiting("asset-upload");


        group.MapPost("/blackout", SetBlackout)
            .RequireRateLimiting("asset-upload");

        group.MapPost("/welcome", ShowWelcome)
            .RequireRateLimiting("asset-upload");

        return app;
    }

    private static IResult GetState(
        PresentationService service,
        HttpContext context)
    {
        context.Response.Headers["Cache-Control"] = "no-store";

        return Results.Ok(service.GetState());
    }

    private static async Task<IResult> Publish(
        Guid sceneId,
        PresentationService service,
        PresentationNotifier notifier)
    {
        try
        {
            var state = service.Publish(sceneId);

            if (state is null)
            {
                return Results.NotFound(new
                {
                    Error = "Scene not found."
                });
            }

            await notifier.NotifyAsync(state);

            return Results.Ok(state);
        }
        catch (FileNotFoundException)
        {
            return Results.Conflict(new
            {
                Error = "Presentation asset is unavailable."
            });
        }
    }

    private static async Task<IResult> SetBlackout(
        BlackoutRequest request,
        PresentationService service,
        PresentationNotifier notifier)
    {
        if (request.Enabled is not bool enabled)
        {
            return Results.BadRequest(new
            {
                Error = "Blackout state is required."
            });
        }

        var state = service.SetBlackout(enabled);

        await notifier.NotifyAsync(state);

        return Results.Ok(state);
    }

    private static async Task<IResult> UpdateFogOfWar(
    LiveFogOfWarRequest request,
    PresentationService service,
    PresentationNotifier notifier)
    {
        if (
            request.SceneId is not Guid sceneId ||
            sceneId == Guid.Empty ||
            request.ExpectedRevision is not long expectedRevision ||
            expectedRevision < 0
        )
        {
            return Results.BadRequest(new
            {
                Error = "Scene ID and expected revision are required."
            });
        }

        FogOfWarMode? mode = null;

        if (request.Mode is not null)
        {
            if (
                !Enum.TryParse<FogOfWarMode>(
                    request.Mode,
                    ignoreCase: true,
                    out var parsedMode
                ) ||
                !string.Equals(
                    Enum.GetName(parsedMode),
                    request.Mode,
                    StringComparison.OrdinalIgnoreCase
                )
            )
            {
                return Results.BadRequest(new
                {
                    Error = "Invalid fog-of-war mode."
                });
            }

            mode = parsedMode;
        }

        if (mode is not null)
        {
            if (
                request.ZoneId is not null ||
                request.IsRevealed is not null
            )
            {
                return Results.BadRequest(new
                {
                    Error = "Mode and visibility must be updated separately."
                });
            }
        }
        else if (request.IsRevealed is null)
        {
            return Results.BadRequest(new
            {
                Error = "Fog-of-war operation is required."
            });
        }

        if (request.ZoneId == Guid.Empty)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid visibility zone ID."
            });
        }

        try
        {
            var state = service.UpdateFogOfWar(
                sceneId,
                expectedRevision,
                mode,
                request.ZoneId,
                request.IsRevealed
            );

            if (state is null)
            {
                return Results.Conflict(new
                {
                    Error = "Presentation state has changed."
                });
            }

            await notifier.NotifyAsync(state);

            return Results.Ok(state);
        }
        catch (ArgumentException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
    }


    private static async Task<IResult> ShowWelcome(
        PresentationService service,
        PresentationNotifier notifier)
    {
        var state = service.ShowWelcome();

        await notifier.NotifyAsync(state);

        return Results.Ok(state);
    }
}
