using DreamGrid.Api.Security;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/health")
            .WithTags("System");

        group.MapGet("", GetHealth)
            .RequireAuthorization(
                DeviceAccess.DisplayOrGmPolicy
            );

        return app;
    }

    private static IResult GetHealth(
        SystemHealthService service,
        HttpContext context)
    {
        context.Response.Headers.CacheControl = "no-store";

        return Results.Ok(service.GetHealth());
    }
}
