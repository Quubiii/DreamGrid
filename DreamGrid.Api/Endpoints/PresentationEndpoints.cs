using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class PresentationEndpoints
{
    public static IEndpointRouteBuilder MapPresentationEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/presentation")
            .WithTags("Presentation");

        group.MapGet("/", GetState);

        group.MapPost("/publish/{sceneId:guid}", Publish)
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
        catch (FogOfWarRenderingUnavailableException)
        {
            return Results.Conflict(new
            {
                Error = "Fog-of-war rendering is not available yet."
            });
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

    private static async Task<IResult> ShowWelcome(
        PresentationService service,
        PresentationNotifier notifier)
    {
        var state = service.ShowWelcome();

        await notifier.NotifyAsync(state);

        return Results.Ok(state);
    }
}
