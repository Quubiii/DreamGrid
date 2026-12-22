using DreamGrid.Api.Contracts.Scenes;
using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Services;
using Microsoft.Data.Sqlite;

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

        group.MapPost("/", CreateScene)
            .RequireRateLimiting("asset-upload");

        group.MapPost("/{id:guid}/duplicate", DuplicateScene)
            .RequireRateLimiting("asset-upload");

        group.MapPut("/{id:guid}", UpdateScene)
            .RequireRateLimiting("asset-upload");

        group.MapDelete("/{id:guid}", DeleteScene)
            .RequireRateLimiting("asset-upload");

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

    private static IResult UpdateScene(
        Guid id,
        UpdateSceneRequest request,
        SceneService service)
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

        var configuration = request.Configuration;
        var transform = configuration?.Transform;

        if (configuration is null ||
            transform is null ||
            transform.OffsetX is null ||
            transform.OffsetY is null ||
            transform.Scale is null ||
            transform.RotationDegrees is null)
        {
            return Results.BadRequest(new
            {
                Error = "Complete scene configuration is required."
            });
        }

        if (!TryParseFitMode(
                transform.FitMode,
                out var fitMode))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid content fit mode."
            });
        }

        try
        {
            var contentTransform = new ContentTransform(
                transform.OffsetX.Value,
                transform.OffsetY.Value,
                transform.Scale.Value,
                transform.RotationDegrees.Value,
                fitMode
            );

            GridConfiguration? grid = null;

            if (configuration.Grid is { } inputGrid)
            {
                if (
                    inputGrid.Visible is not bool visible ||
                    inputGrid.CellSize is not double cellSize ||
                    inputGrid.OffsetX is not double offsetX ||
                    inputGrid.OffsetY is not double offsetY ||
                    inputGrid.Color is not string color ||
                    inputGrid.Opacity is not double opacity
                )
                {
                    return Results.BadRequest(new
                    {
                        Error = "Complete grid configuration is required."
                    });
                }

                grid = new GridConfiguration(
                    visible,
                    cellSize,
                    offsetX,
                    offsetY,
                    color,
                    opacity
                );
            }

            var fogOfWar =
                configuration.FogOfWar?.ToConfiguration();

            var sceneConfiguration = new SceneConfiguration(
                contentTransform,
                configuration.BackgroundColor,
                configuration.FrameColor,
                configuration.FrameWidth,
                grid,
                fogOfWar
            );

            var scene = service.Update(
                id,
                name,
                request.AssetId,
                presentationMode,
                sceneConfiguration,
                request.GmNotes,
                preserveFogOfWar: fogOfWar is null
            );

            if (scene is null)
            {
                return Results.NotFound(new
                {
                    Error = "Scene not found."
                });
            }

            return Results.Ok(SceneResponse.FromScene(scene));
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
    }

    private static IResult DeleteScene(
        Guid id,
        ISceneRepository repository,
        PresentationService presentation)
    {
        if (presentation.IsPublished(id))
        {
            return Results.Conflict(new
            {
                Error = "The published scene cannot be deleted."
            });
        }

        try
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
        catch (SqliteException exception)
            when (exception.SqliteErrorCode == 19)
        {
            return Results.Conflict(new
            {
                Error = "The scene is referenced by retained session or presentation data."
            });
        }

    }

    private static IResult DuplicateScene(
        Guid id,
        DuplicateSceneRequest request,
        SceneService service)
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

        try
        {
            var scene = service.Duplicate(id, name);

            if (scene is null)
            {
                return Results.NotFound(new
                {
                    Error = "Scene not found."
                });
            }

            return Results.Created(
                $"/api/scenes/{scene.Id}",
                SceneResponse.FromScene(scene)
            );
        }
        catch (KeyNotFoundException exception)
        {
            return Results.NotFound(new
            {
                Error = exception.Message
            });
        }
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

    private static bool TryParseFitMode(
        string? value,
        out ContentFitMode fitMode)
    {
        return Enum.TryParse(
                   value,
                   ignoreCase: true,
                   out fitMode
               ) &&
               string.Equals(
                   Enum.GetName(fitMode),
                   value,
                   StringComparison.OrdinalIgnoreCase
               );
    }
}
