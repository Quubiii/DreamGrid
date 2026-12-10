using DreamGrid.Api.Contracts.Scenes;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;

namespace DreamGrid.Api.Endpoints;

public static class SceneEndpoints
{
    public static IEndpointRouteBuilder MapSceneEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/scenes")
            .WithTags("Scenes");

        group.MapGet("/", GetAllScenes);

        group.MapGet("/{id:guid}", GetSceneById);

        group.MapPost("/", CreateScene);

        group.MapDelete("/{id:guid}", DeleteScene);

        return app;
    }

    private static IResult GetAllScenes(ISceneRepository repository)
    {
        return Results.Ok(repository.GetAll());
    }

    private static IResult GetSceneById(Guid id, ISceneRepository repository)
    {
        var scene = repository.GetById(id);
        
        if (scene is null)
        {
            return Results.NotFound(new
            {
                Error = $"Scene {id} not found."
            });
        }
        
        return Results.Ok(scene);
    }

    private static IResult CreateScene(CreateSceneRequest request, ISceneRepository repository)
    {
        if (request.Map is null)
        {
            return Results.BadRequest(new
            {
                Error = "Map is required."
            });
        }

        try
        {
            var map = new MapAsset(
                request.Map.Name,
                request.Map.OriginalFileName,
                request.Map.Width,
                request.Map.Height
            );

            var scene = new Scene(request.Name, map);

            repository.Add(scene);

            return Results.Created($"/api/scenes/{scene.Id}", scene);
        }
        catch (ArgumentException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
    }

    private static IResult DeleteScene(Guid id, ISceneRepository repository, InMemoryMapStorage storage)
    {
        var scene = repository.GetById(id);

        if (scene is null)
        {
            return Results.NotFound(new
            {
                Error = $"Scene {id} not found."
            });
        }

        if (!repository.Remove(id))
        {
            return Results.NotFound(new
            {
                Error = $"Scene {id} not found."
            });
        }

        storage.Remove(scene.Map.Id);

        return Results.NoContent();
    }
}