using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using Microsoft.AspNetCore.Mvc;
using SkiaSharp;

namespace DreamGrid.Api.Endpoints;

public static class MapEndpoints
{
    private const long MaxFileSize = 10 * 1024 * 1024;
    private const long MaxPixelCount = 4096L * 4096L;
    private const int MaxImageDimension = 4096;

    public static IEndpointRouteBuilder MapMapEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/scenes")
            .WithTags("Maps");

        group.MapPost("/upload", UploadMap)
            .RequireRateLimiting("asset-upload")
            .DisableAntiforgery();

        group.MapGet("/{id:guid}/map", GetMap);

        return app;
    }

    private static async Task<IResult> UploadMap(
        [FromForm] string sceneName,
        [FromForm] string mapName,
        IFormFile file,
        ISceneRepository repository,
        InMemoryMapStorage storage,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(sceneName))
        {
            return Results.BadRequest(new
            {
                Error = "Scene name is required."
            });
        }

        if (string.IsNullOrWhiteSpace(mapName))
        {
            return Results.BadRequest(new
            {
                Error = "Map name is required."
            });
        }

        if (file.Length == 0)
        {
            return Results.BadRequest(new
            {
                Error = "File is empty."
            });
        }

        if (file.Length > MaxFileSize)
        {
            return Results.StatusCode(
                StatusCodes.Status413PayloadTooLarge
            );
        }

        using var stream = new MemoryStream();

        await file.CopyToAsync(stream, cancellationToken);

        var content = stream.ToArray();

        stream.Position = 0;

        using var codec = SKCodec.Create(stream);

        if (codec is null)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid image file."
            });
        }

        var contentType = codec.EncodedFormat switch
        {
            SKEncodedImageFormat.Png => "image/png",
            SKEncodedImageFormat.Jpeg => "image/jpeg",
            _ => null
        };

        if (contentType is null)
        {
            return Results.BadRequest(new
            {
                Error = "Only PNG and JPEG are supported."
            });
        }

        var width = codec.Info.Width;
        var height = codec.Info.Height;

        if (width <= 0 ||
            height <= 0 ||
            width > MaxImageDimension ||
            height > MaxImageDimension ||
            (long)width * height > MaxPixelCount)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid or excessive image dimensions."
            });
        }

        if (codec.EncodedOrigin != SKEncodedOrigin.TopLeft)
        {
            return Results.BadRequest(new
            {
                Error = "Image orientation must be normalized."
            });
        }

        var imageInfo = new SKImageInfo(
            width,
            height,
            SKColorType.Rgba8888,
            SKAlphaType.Premul
        );

        using var bitmap = new SKBitmap(imageInfo);

        var decodeResult = codec.GetPixels(
            imageInfo,
            bitmap.GetPixels()
        );

        if (decodeResult != SKCodecResult.Success)
        {
            return Results.BadRequest(new
            {
                Error = "Image could not be decoded."
            });
        }

        try
        {
            var originalFileName = Path.GetFileName(file.FileName.Replace('\\', '/'));

            var map = new MapAsset(mapName, originalFileName, width, height);

            var scene = new Scene(sceneName, map);

            storage.Add(map.Id, new StoredMap(content, contentType));

            try
            {
                repository.Add(scene);
            }
            catch
            {
                storage.Remove(map.Id);
                throw;
            }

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

    private static IResult GetMap(Guid id, ISceneRepository repository, InMemoryMapStorage storage)
    {
        var scene = repository.GetById(id);

        if (scene is null)
        {
            return Results.NotFound(new
            {
                Error = "Scene not found."
            });
        }

        var map = storage.Get(scene.Map.Id);

        if (map is null)
        {
            return Results.NotFound(new
            {
                Error = "Map image not found."
            });
        }

        return Results.File(map.Content, map.ContentType);
    }
}