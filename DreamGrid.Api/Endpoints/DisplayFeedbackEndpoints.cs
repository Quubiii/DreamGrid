using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class DisplayFeedbackEndpoints
{
    public static IEndpointRouteBuilder MapDisplayFeedbackEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/presentation/displays")
            .WithTags("Display Feedback");

        group.MapGet("/", GetDisplays)
            .RequireAuthorization();

        group.MapPost("/", Report)
            .RequireAuthorization(
                DeviceAccess.LocalDisplayPolicy
            );

        return app;
    }

    private static IResult GetDisplays(
        DisplayFeedbackService service,
        HttpContext context)
    {
        context.Response.Headers["Cache-Control"] = "no-store";

        return Results.Ok(service.GetDisplays());
    }

    private static IResult Report(
        DisplayFeedbackRequest request,
        DisplayFeedbackService service)
    {
        if (
            request.DisplayId == Guid.Empty ||
            request.Sequence is not long sequence ||
            sequence < 1 ||
            request.Revision is not long revision ||
            revision < 0 ||
            request.RenderedRevision is < 0 ||
            request.RenderedRevision > revision ||
            request.Status is not (
                "Loading" or "Ready" or "Error" or "Calibration"
                )
        )
        {
            return Results.BadRequest(new
            {
                Error = "Invalid display feedback."
            });
        }

        if (
            request.Status == "Ready" &&
            request.RenderedRevision != revision
        )
        {
            return Results.BadRequest(new
            {
                Error = "Rendered revision does not match."
            });
        }

        if (
            request.Geometry is { IsValid: false } ||
            request.CalibrationDiameter is < 10 or > 400 ||
            (
                request.CalibrationDiameter.HasValue &&
                request.Status != "Calibration"
            )
        )
        {
            return Results.BadRequest(new
            {
                Error = "Invalid display geometry."
            });
        }

        var accepted = service.Report(
            request.DisplayId,
            sequence,
            revision,
            request.RenderedRevision,
            request.Status,
            request.Geometry,
            request.CalibrationDiameter
        );

        return accepted
            ? Results.NoContent()
            : Results.StatusCode(
                StatusCodes.Status429TooManyRequests
            );
    }
}
