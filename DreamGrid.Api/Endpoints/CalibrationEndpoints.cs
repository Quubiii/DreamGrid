using DreamGrid.Api.Contracts.Presentation;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;

namespace DreamGrid.Api.Endpoints;

public static class CalibrationEndpoints
{
    public static IEndpointRouteBuilder MapCalibrationEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app
            .MapGroup("/api/calibration")
            .WithTags("Calibration");

        group.MapGet("/", GetState)
            .RequireAuthorization(
                DeviceAccess.DisplayOrGmPolicy
            );
        group.MapPost("/start", Start);
        group.MapPost("/adjust/{delta:int}", Adjust);
        group.MapPost("/stop", Stop);
        group.MapPost("/confirm", Confirm);
        group.MapPost("/reset", Reset);

        return app;
    }

    private static IResult GetState(
        CalibrationService service,
        HttpContext context)
    {
        context.Response.Headers["Cache-Control"] =
            "no-store";

        return Results.Ok(service.GetState());
    }

    private static IResult Start(
        CalibrationService service)
    {
        return Results.Ok(service.Start());
    }

    private static IResult Adjust(
        int delta,
        CalibrationService service)
    {
        if (delta is not (-10 or -1 or 1 or 10))
        {
            return Results.BadRequest(new
            {
                Error = "Invalid calibration adjustment."
            });
        }

        var state = service.Adjust(delta);

        if (state is null)
        {
            return Results.Conflict(new
            {
                Error = "Calibration is not active."
            });
        }

        return Results.Ok(state);
    }

    private static IResult Stop(
        CalibrationService service)
    {
        return Results.Ok(service.Stop());
    }

    private static IResult Confirm(
        ConfirmCalibrationRequest request,
        CalibrationService service)
    {
        if (
            request.Diameter is not int diameter ||
            request.Spacing is not int spacing ||
            diameter is < CalibrationService.MinDiameter
                or > CalibrationService.MaxDiameter ||
            spacing is < 0
                or > CalibrationService.MaxSpacing ||
            diameter + spacing >
            CalibrationService.MaxDiameter
        )
        {
            return Results.BadRequest(new
            {
                Error = "Invalid calibration profile."
            });
        }

        var result = service.Confirm(
            diameter,
            spacing
        );

        if (result is null)
        {
            return Results.Conflict(new
            {
                Error = "Calibration confirmation is unavailable."
            });
        }

        return Results.Ok(result);
    }

    private static IResult Reset(
        CalibrationService service)
    {
        var result = service.Reset();

        if (result is null)
        {
            return Results.Conflict(new
            {
                Error = "Calibration is active."
            });
        }

        return Results.Ok(result);
    }
}
