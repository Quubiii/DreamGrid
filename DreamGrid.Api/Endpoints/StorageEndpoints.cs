using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class StorageEndpoints
{
    public static IEndpointRouteBuilder MapStorageEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/storage")
            .WithTags("Storage");

        group.MapGet("/", GetStorage)
            .RequireRateLimiting("asset-upload");

        return app;
    }

    private static IResult GetStorage(
        StorageManagementService service,
        ILogger<StorageManagementService> logger,
        CancellationToken cancellationToken)
    {
        try
        {
            var report = service.GetReport(cancellationToken);

            return Results.Ok(report);
        }
        catch (Exception exception)
            when (exception is IOException or UnauthorizedAccessException)
        {
            logger.LogError(
                exception,
                "Failed to inspect application storage."
            );

            return Results.Problem(
                title: "Unable to inspect application storage.",
                statusCode: StatusCodes.Status503ServiceUnavailable
            );
        }
    }
}
