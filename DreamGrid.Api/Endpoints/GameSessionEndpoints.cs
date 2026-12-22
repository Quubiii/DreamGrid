using DreamGrid.Api.Contracts.Sessions;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class GameSessionEndpoints
{
    public static IEndpointRouteBuilder MapGameSessionEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/sessions")
            .WithTags("Game Sessions");

        group.MapGet("/", GetAll);

        group.MapPost("/", Create)
            .RequireRateLimiting("asset-upload");

        group.MapPost("/{id:guid}/status/{action}", ChangeStatus)
            .RequireRateLimiting("asset-upload");

        group.MapPatch("/{id:guid}/queue", UpdateQueue)
            .RequireRateLimiting("asset-upload");

        group.MapDelete("/{id:guid}", Delete)
            .RequireRateLimiting("asset-upload");

        return app;
    }

    private static IResult GetAll(
        GameSessionService service,
        HttpContext context)
    {
        context.Response.Headers["Cache-Control"] =
            "no-store";

        return Results.Ok(service.GetAll());
    }

    private static IResult Create(
        CreateGameSessionRequest request,
        GameSessionService service)
    {
        return Execute(() =>
        {
            var id = service.Create(request.Name);

            return Results.Created(
                "/api/sessions",
                new
                {
                    Id = id
                }
            );
        });
    }

    private static async Task<IResult> ChangeStatus(
        Guid id,
        string action,
        GameSessionService service,
        PresentationService presentation,
        PresentationNotifier notifier,
        CalibrationService calibration)
    {
        if (calibration.GetState().Active)
        {
            return Results.Conflict(new
            {
                Error = "Calibration is active."
            });
        }

        try
        {
            service.ChangeStatus(id, action);

            if (action is "start" or "end")
            {
                await notifier.NotifyAsync(
                    presentation.GetState()
                );
            }

            return Results.NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return Results.NotFound(new
            {
                Error = exception.Message
            });
        }
        catch (InvalidOperationException exception)
        {
            return Results.Conflict(new
            {
                Error = exception.Message
            });
        }
    }

    private static IResult UpdateQueue(
        Guid id,
        UpdateSessionQueueRequest request,
        GameSessionService service)
    {
        return Execute(() =>
        {
            if (request.SceneId is not Guid sceneId ||
                request.Action is null)
            {
                return Results.BadRequest(new
                {
                    Error = "Scene ID and action are required."
                });
            }

            service.UpdateQueue(
                id,
                sceneId,
                request.Action
            );

            return Results.NoContent();
        });
    }

    private static IResult Delete(
        Guid id,
        GameSessionService service)
    {
        return Execute(() =>
        {
            service.Delete(id);

            return Results.NoContent();
        });
    }

    private static IResult Execute(Func<IResult> action)
    {
        try
        {
            return action();
        }
        catch (ArgumentException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
        catch (KeyNotFoundException exception)
        {
            return Results.NotFound(new
            {
                Error = exception.Message
            });
        }
        catch (InvalidOperationException exception)
        {
            return Results.Conflict(new
            {
                Error = exception.Message
            });
        }
    }
}
