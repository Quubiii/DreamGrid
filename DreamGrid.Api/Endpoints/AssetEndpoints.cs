using DreamGrid.Api.Contracts.Assets;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class AssetEndpoints
{
    private const int DefaultPageSize = 30;

    private const int MaxPageSize = 100;

    private const int MaxNameLength = 120;

    private const int MaxFileNameLength = 255;

    public static IEndpointRouteBuilder MapAssetEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/assets")
            .WithTags("Assets");

        group.MapGet("/", GetAssets);

        group.MapGet("/{id:guid}", GetAssetById);

        group.MapGet("/{id:guid}/image", GetImage);

        group.MapGet("/{id:guid}/thumbnail", GetThumbnail);

        group.MapPost("/upload", UploadAsset)
            .RequireRateLimiting("asset-upload")
            .DisableAntiforgery();

        return app;
    }

    private static IResult GetAssets(
        IAssetRepository repository,
        int offset = 0,
        int limit = DefaultPageSize)
    {
        if (offset < 0 ||
            limit < 1 ||
            limit > MaxPageSize)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid pagination parameters."
            });
        }

        var assets = repository.GetPage(
            offset,
            limit
        );

        var response = assets
            .Select(AssetResponse.FromAsset)
            .ToArray();

        return Results.Ok(response);
    }

    private static IResult GetAssetById(
        Guid id,
        IAssetRepository repository)
    {
        var asset = repository.GetById(id);

        if (asset is null)
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        return Results.Ok(
            AssetResponse.FromAsset(asset)
        );
    }

    private static IResult GetImage(
        Guid id,
        IAssetRepository repository,
        AssetStorage storage)
    {
        var asset = repository.GetById(id);

        if (asset is null)
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        var path = storage.GetOriginalPath(id);

        if (!File.Exists(path))
        {
            return Results.NotFound(new
            {
                Error = "Asset image not found."
            });
        }

        return Results.File(
            path,
            asset.ContentType,
            enableRangeProcessing: true
        );
    }

    private static IResult GetThumbnail(
        Guid id,
        IAssetRepository repository,
        AssetStorage storage)
    {
        if (repository.GetById(id) is null)
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        var path = storage.GetThumbnailPath(id);

        if (!File.Exists(path))
        {
            return Results.NotFound(new
            {
                Error = "Asset thumbnail not found."
            });
        }

        return Results.File(path, "image/png");
    }

    private static async Task<IResult> UploadAsset(
        HttpRequest request,
        AssetService service,
        StorageCapacity capacity,
        CancellationToken cancellationToken)
    {
        if (!request.HasFormContentType ||
            !request.ContentType!.StartsWith(
                "multipart/form-data",
                StringComparison.OrdinalIgnoreCase))
        {
            return Results.BadRequest(new
            {
                Error = "Multipart form data is required."
            });
        }

        if (request.ContentLength >
            StorageCapacity.MaxRequestSize)
        {
            return Results.StatusCode(
                StatusCodes.Status413PayloadTooLarge
            );
        }

        if (!capacity.CanAcceptUpload())
        {
            return Results.Problem(
                title: "Insufficient storage space.",
                statusCode: 507
            );
        }

        IFormCollection form;

        try
        {
            form = await request.ReadFormAsync(
                cancellationToken
            );
        }
        catch (BadHttpRequestException exception)
        {
            return Results.StatusCode(
                exception.StatusCode
            );
        }
        catch (InvalidDataException)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid multipart request."
            });
        }

        var name = form["name"].ToString().Trim();

        var categoryValue =
            form["category"].ToString().Trim();

        if (string.IsNullOrWhiteSpace(name) ||
            name.Length > MaxNameLength ||
            form["name"].Count != 1)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset name."
            });
        }

        if (form["category"].Count != 1 ||
            !Enum.TryParse<AssetCategory>(
                categoryValue,
                ignoreCase: true,
                out var category) ||
            !string.Equals(
                Enum.GetName(category),
                categoryValue,
                StringComparison.OrdinalIgnoreCase))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset category."
            });
        }

        var file = form.Files.GetFile("file");

        if (file is null ||
            file.Length == 0 ||
            form.Files.Count != 1)
        {
            return Results.BadRequest(new
            {
                Error = "Exactly one non-empty image is required."
            });
        }

        if (file.Length > AssetStorage.MaxFileSize)
        {
            return Results.StatusCode(
                StatusCodes.Status413PayloadTooLarge
            );
        }

        var originalFileName = Path.GetFileName(
            file.FileName.Replace('\\', '/')
        );

        if (string.IsNullOrWhiteSpace(originalFileName) ||
            originalFileName.Length > MaxFileNameLength)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid original file name."
            });
        }

        if (!capacity.CanAcceptUpload())
        {
            return Results.Problem(
                title: "Insufficient storage space.",
                statusCode: 507
            );
        }

        try
        {
            using var source = file.OpenReadStream();

            var asset = await service.CreateAsync(
                name,
                originalFileName,
                category,
                source,
                cancellationToken
            );

            return Results.Created(
                $"/api/assets/{asset.Id}",
                AssetResponse.FromAsset(asset)
            );
        }
        catch (InvalidDataException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
    }
}