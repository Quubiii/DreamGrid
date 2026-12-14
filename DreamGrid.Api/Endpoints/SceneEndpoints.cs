using DreamGrid.Api.Contracts.Scenes;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Repositories;

namespace DreamGrid.Api.Endpoints;

public static class SceneEndpoints
{
    public static IEndpointRouteBuilder MapSceneEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/scenes")
            .WithTags("Scenes");

        group.MapGet("/", GetAllScenes);
        group.MapGet("/{id:guid}", GetSceneById);

        group.MapPost("/", CreateScene);
        group.MapDelete("/{id:guid}", DeleteScene);

        return app;
    }

    // Read operations

    private static IResult GetAllScenes(
        ISceneRepository repository)
    {
        var scenes = repository.GetAll()
            .Select(SceneResponse.FromScene)
            .ToArray();

        return Results.Ok(scenes);
    }

    private static IResult GetSceneById(
        Guid id,
        ISceneRepository repository)
    {
        var scene = repository.GetById(id);

        if (scene is null)
        {
            return Results.NotFound(new
            {
                Error = "Scene not found."
            });
        }

        return Results.Ok(SceneResponse.FromScene(scene));
    }

    // Write operations

    private static IResult CreateScene(
        CreateSceneRequest request,
        ISceneRepository sceneRepository,
        IAssetRepository assetRepository)
    {
        var name = request.Name?.Trim();

        if (string.IsNullOrWhiteSpace(name) ||
            name.Length > Scene.MaxNameLength)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid scene name."
            });
        }

        if (!TryParsePresentationMode(
                request.PresentationMode,
                out var presentationMode))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid presentation mode."
            });
        }

        if (request.AssetId == Guid.Empty)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset ID."
            });
        }

        if (presentationMode != PresentationMode.Ambient &&
            request.AssetId is null)
        {
            return Results.BadRequest(new
            {
                Error = "An asset is required for this presentation mode."
            });
        }

        if (request.AssetId is Guid assetId &&
            assetRepository.GetById(assetId) is null)
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        var scene = new Scene(
            name,
            request.AssetId,
            presentationMode
        );

        sceneRepository.Add(scene);

        return Results.Created(
            $"/api/scenes/{scene.Id}",
            SceneResponse.FromScene(scene)
        );
    }

    private static IResult DeleteScene(
        Guid id,
        ISceneRepository repository)
    {
        if (!repository.Remove(id))
        {
            return Results.NotFound(new
            {
                Error = "Scene not found."
            });
        }

        return Results.NoContent();
    }

    // Helper methods

    private static bool TryParsePresentationMode(
        string? value,
        out PresentationMode mode)
    {
        return Enum.TryParse(
                   value,
                   ignoreCase: true,
                   out mode
               ) &&
               string.Equals(
                   Enum.GetName(mode),
                   value,
                   StringComparison.OrdinalIgnoreCase
               );
    }
}