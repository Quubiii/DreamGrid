using System.Security.Claims;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace DreamGrid.Api.Endpoints;

public static class AuthEndpoints
{
    public sealed record LoginRequest(
        string? Username,
        string? Password
    );

    public static IEndpointRouteBuilder MapAuthEndpoints(
        this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth")
            .WithTags("Authentication");

        group.MapGet("/status", GetStatus)
            .AllowAnonymous();

        group.MapPost("/login", Login)
            .AllowAnonymous()
            .RequireRateLimiting("auth-login");

        group.MapPost("/logout", Logout)
            .RequireAuthorization();

        group.MapGet("/display", GetDisplayState)
            .RequireAuthorization(
                DeviceAccess.LocalDisplayPolicy
            );

        group.MapPost("/recover", Recover)
            .RequireAuthorization(
                DeviceAccess.LocalDisplayPolicy
            );

        return app;
    }

    private static IResult GetStatus(
        HttpContext context)
    {
        return Results.Ok(new
        {
            Authenticated = context.User.IsInRole(
                DeviceAccess.GmRole
            )
        });
    }

    private static IResult GetDisplayState(
        AccessSessionService access,
        IConfiguration configuration)
    {
        var state = access.GetLocalState();

        return Results.Ok(new
        {
            state.Authenticated,
            state.Username,
            state.Password,

            NetworkName =
                configuration["Device:NetworkName"],

            AdminUrl =
                configuration["Kestrel:Endpoints:Hotspot:Url"]
        });
    }

    private static async Task<IResult> Login(
        LoginRequest request,
        AccessSessionService access,
        HttpContext context)
    {
        if (context.Connection.LocalPort ==
            DeviceAccess.DisplayPort)
        {
            return Results.StatusCode(
                StatusCodes.Status403Forbidden
            );
        }

        var sessionId = access.TryLogin(
            request.Username,
            request.Password
        );

        if (sessionId is null)
        {
            return Results.Unauthorized();
        }

        var claims = new[]
        {
            new Claim(
                ClaimTypes.NameIdentifier,
                sessionId
            ),

            new Claim(
                ClaimTypes.Role,
                DeviceAccess.GmRole
            ),

            new Claim(
                ClaimTypes.Name,
                "GM"
            )
        };

        var identity = new ClaimsIdentity(
            claims,
            CookieAuthenticationDefaults.AuthenticationScheme
        );

        var principal = new ClaimsPrincipal(
            identity
        );

        await context.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            principal,
            new AuthenticationProperties
            {
                IsPersistent = false,
                AllowRefresh = false
            }
        );

        return Results.Ok(new
        {
            Authenticated = true
        });
    }

    private static async Task<IResult> Logout(
        AccessSessionService access,
        CalibrationService calibration,
        HttpContext context)
    {
        var sessionId = context.User.FindFirst(
            ClaimTypes.NameIdentifier
        )?.Value;

        if (access.End(sessionId))
        {
            calibration.Stop();
        }

        await context.SignOutAsync(
            CookieAuthenticationDefaults.AuthenticationScheme
        );

        return Results.NoContent();
    }

    private static IResult Recover(
        AccessSessionService access,
        CalibrationService calibration)
    {
        access.Recover();

        calibration.Stop();

        return Results.NoContent();
    }
}
