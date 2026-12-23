using DreamGrid.Api.Contracts.Assets;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using DreamGrid.Api.Security;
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
        group.MapGet("/{id:guid}/image", GetImage)
            .RequireAuthorization(
                DeviceAccess.DisplayOrGmPolicy
            );
        group.MapGet("/{id:guid}/thumbnail", GetThumbnail);
        group.MapGet("/{id:guid}/download", DownloadAsset);

        group.MapGet("/{id:guid}/usage", GetAssetUsage)
            .RequireRateLimiting("asset-upload");

        group.MapPost("/upload", UploadAsset)
            .RequireRateLimiting("asset-upload")
            .DisableAntiforgery();

        group.MapPost("/deletion-preview", PreviewDeletion)
            .RequireRateLimiting("asset-upload");

        group.MapPost("/delete", DeleteAssets)
            .RequireRateLimiting("asset-upload");

        group.MapPut("/{id:guid}", UpdateAsset)
            .RequireRateLimiting("asset-upload");

        group.MapDelete("/{id:guid}", DeleteAsset)
            .RequireRateLimiting("asset-upload");

        return app;
    }

    // Read operations

    private static IResult GetAssets(
        IAssetRepository repository,
        int offset = 0,
        int limit = DefaultPageSize,
        string? search = null,
        string? category = null,
        string sort = "createdAt",
        string direction = "desc",
        bool unusedOnly = false)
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

        if (search is not null && search.Length > MaxNameLength)
        {
            return Results.BadRequest(new
            {
                Error = "Search query is too long."
            });
        }

        AssetCategory? categoryFilter = null;

        if (!string.IsNullOrWhiteSpace(category))
        {
            if (!TryParseCategory(category, out var parsedCategory))
            {
                return Results.BadRequest(new
                {
                    Error = "Invalid asset category."
                });
            }

            categoryFilter = parsedCategory;
        }

        if (!Enum.TryParse<AssetSort>(
                sort,
                ignoreCase: true,
                out var sortValue) ||
            !string.Equals(
                Enum.GetName(sortValue),
                sort,
                StringComparison.OrdinalIgnoreCase))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset sort option."
            });
        }

        var ascending = string.Equals(
            direction,
            "asc",
            StringComparison.OrdinalIgnoreCase
        );

        var descending = string.Equals(
            direction,
            "desc",
            StringComparison.OrdinalIgnoreCase
        );

        if (!ascending && !descending)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid sort direction."
            });
        }

        var assets = repository.GetPage(
            offset,
            limit,
            search,
            categoryFilter,
            sortValue,
            descending,
            unusedOnly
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

        return Results.Ok(AssetResponse.FromAsset(asset));
    }

    private static IResult GetImage(
        Guid id,
        IAssetRepository repository,
        AssetStorage storage,
        PresentationService presentation,
        HttpContext context)
    {
        if (!context.User.IsInRole(DeviceAccess.GmRole))
        {
            var currentAssetId =
                presentation.GetState().Scene?.Asset?.Id;

            if (currentAssetId != id)
            {
                return Results.NotFound();
            }
        }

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

    private static IResult DownloadAsset(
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

        var fileName = GetDownloadFileName(
            asset.OriginalFileName,
            asset.ContentType
        );

        return Results.File(
            path,
            asset.ContentType,
            fileDownloadName: fileName,
            enableRangeProcessing: true
        );
    }

    private static IResult GetAssetUsage(
        Guid id,
        AssetDeletionService service)
    {
        var usage = service.GetUsage(id);

        if (usage.BlockedReason == "AssetNotFound")
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        return Results.Ok(usage);
    }

    private static IResult PreviewDeletion(
        AssetDeletionRequest request,
        AssetDeletionService service)
    {
        if (request.AssetIds is null)
        {
            return Results.BadRequest(new
            {
                Error = "Asset IDs are required."
            });
        }

        try
        {
            return Results.Ok(
                service.Preview(request.AssetIds)
            );
        }
        catch (ArgumentException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
    }

    // Write operations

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

        if (request.ContentLength > StorageCapacity.MaxRequestSize)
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
            form = await request.ReadFormAsync(cancellationToken);
        }
        catch (BadHttpRequestException exception)
        {
            return Results.StatusCode(exception.StatusCode);
        }
        catch (InvalidDataException)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid multipart request."
            });
        }

        var name = form["name"].ToString().Trim();
        var categoryValue = form["category"].ToString().Trim();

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
            !TryParseCategory(categoryValue, out var category))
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

    private static IResult UpdateAsset(
        Guid id,
        UpdateAssetRequest request,
        AssetService service)
    {
        var name = request.Name?.Trim();

        if (string.IsNullOrWhiteSpace(name) ||
            name.Length > MaxNameLength)
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset name."
            });
        }

        if (!TryParseCategory(request.Category, out var category))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid asset category."
            });
        }

        var asset = service.UpdateMetadata(id, name, category);

        if (asset is null)
        {
            return Results.NotFound(new
            {
                Error = "Asset not found."
            });
        }

        return Results.Ok(AssetResponse.FromAsset(asset));
    }

    private static IResult DeleteAsset(
        Guid id,
        AssetDeletionService service,
        bool confirmed = false)
    {
        return DeleteSelectedAssets(
            [id],
            confirmed,
            service
        );
    }

    private static IResult DeleteAssets(
        AssetDeletionRequest request,
        AssetDeletionService service)
    {
        if (request.AssetIds is null)
        {
            return Results.BadRequest(new
            {
                Error = "Asset IDs are required."
            });
        }

        return DeleteSelectedAssets(
            request.AssetIds,
            request.Confirmed,
            service
        );
    }

    // Helper methods

    private static bool TryParseCategory(
        string? value,
        out AssetCategory category)
    {
        return Enum.TryParse(
                   value,
                   ignoreCase: true,
                   out category
               ) &&
               string.Equals(
                   Enum.GetName(category),
                   value,
                   StringComparison.OrdinalIgnoreCase
               );
    }

    private static string GetDownloadFileName(
        string originalFileName,
        string contentType)
    {
        var fileName = Path.GetFileName(
            originalFileName.Replace('\\', '/')
        );

        fileName = string.Concat(
            fileName.Select(character =>
                char.IsControl(character) ||
                "<>:\"/\\|?*".Contains(character)
                    ? '_'
                    : character)
        ).Trim(' ', '.');

        var extension = Path.GetExtension(fileName);

        var expectedExtension = contentType switch
        {
            "image/png" => ".png",
            "image/jpeg" => ".jpg",
            "image/webp" => ".webp",

            _ => throw new InvalidOperationException(
                "Unsupported image content type."
            )
        };

        var validExtension =
            string.Equals(
                extension,
                expectedExtension,
                StringComparison.OrdinalIgnoreCase
            ) ||
            (contentType == "image/jpeg" &&
             string.Equals(
                 extension,
                 ".jpeg",
                 StringComparison.OrdinalIgnoreCase
             ));

        if (validExtension)
        {
            return fileName;
        }

        var name = Path.GetFileNameWithoutExtension(fileName);

        if (string.IsNullOrWhiteSpace(name))
        {
            name = "asset";
        }

        return name + expectedExtension;
    }

    private static IResult DeleteSelectedAssets(
        IReadOnlyList<Guid> ids,
        bool confirmed,
        AssetDeletionService service)
    {
        if (!confirmed)
        {
            return Results.BadRequest(new
            {
                Error = "Asset deletion requires explicit confirmation."
            });
        }

        try
        {
            var result = service.Delete(ids);

            if (!result.Accepted)
            {
                if (ids.Count == 1 &&
                    result.Preview.Assets[0].BlockedReason ==
                    "AssetNotFound")
                {
                    return Results.NotFound(result);
                }

                return Results.Conflict(result);
            }

            if (!result.Completed)
            {
                return Results.Json(
                    result,
                    statusCode: StatusCodes.Status202Accepted
                );
            }

            return Results.Ok(result);
        }
        catch (ArgumentException exception)
        {
            return Results.BadRequest(new
            {
                Error = exception.Message
            });
        }
    }
}
