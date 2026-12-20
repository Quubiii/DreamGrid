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

    // Read operations

    private static IResult GetState(
        PresentationService service,
        HttpContext context)
    {
        context.Response.Headers["Cache-Control"] = "no-store";

        return Results.Ok(service.GetState());
    }

    // Write operations

    private static IResult Publish(
        Guid sceneId,
        PresentationService service)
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

    private static IResult SetBlackout(
        BlackoutRequest request,
        PresentationService service)
    {
        if (request.Enabled is not bool enabled)
        {
            return Results.BadRequest(new
            {
                Error = "Blackout state is required."
            });
        }

        return Results.Ok(
            service.SetBlackout(enabled)
        );
    }

    private static IResult ShowWelcome(
        PresentationService service)
    {
        return Results.Ok(
            service.ShowWelcome()
        );
    }
}
