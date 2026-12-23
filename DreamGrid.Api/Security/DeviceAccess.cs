using System.Net;
using System.Security.Claims;
using DreamGrid.Api.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;

namespace DreamGrid.Api.Security;

public static class DeviceAccess
{
    public const int GmPort = 5080;

    public const int DisplayPort = 5081;

    public const string GmRole = "GM";

    public const string LocalDisplayPolicy =
        "LocalDisplay";

    public const string DisplayOrGmPolicy =
        "DisplayOrGm";

    public const string DisplayGroup =
        "display";

    public static string GmGroup(string sessionId)
    {
        return $"gm:{sessionId}";
    }

    public static bool IsLocalDisplay(
        HttpContext context)
    {
        var localIp = context.Connection.LocalIpAddress;
        var remoteIp = context.Connection.RemoteIpAddress;

        return context.Connection.LocalPort == DisplayPort &&
               localIp is not null &&
               remoteIp is not null &&
               IPAddress.IsLoopback(localIp) &&
               IPAddress.IsLoopback(remoteIp) &&
               context.Request.Host.Host == "127.0.0.1" &&
               context.Request.Host.Port == DisplayPort;
    }

    public static IServiceCollection AddDeviceAccess(
        this IServiceCollection services)
    {
        services.AddSingleton<AccessSessionService>();

        services
            .AddAuthentication(
                CookieAuthenticationDefaults.AuthenticationScheme
            )
            .AddCookie(options =>
            {
                options.Cookie.Name =
                    "DreamGrid.Access";

                options.Cookie.HttpOnly = true;

                options.Cookie.SameSite =
                    SameSiteMode.Strict;

                options.Cookie.SecurePolicy =
                    CookieSecurePolicy.SameAsRequest;

                options.Cookie.Path = "/";

                options.ExpireTimeSpan =
                    TimeSpan.FromDays(7);

                options.SlidingExpiration = false;

                options.Events.OnValidatePrincipal =
                    context =>
                    {
                        if (context.HttpContext.Connection.LocalPort ==
                            DisplayPort)
                        {
                            context.RejectPrincipal();

                            return Task.CompletedTask;
                        }

                        var access = context.HttpContext
                            .RequestServices
                            .GetRequiredService<AccessSessionService>();

                        var sessionId = context.Principal?
                            .FindFirst(
                                ClaimTypes.NameIdentifier
                            )?.Value;

                        if (!access.IsCurrent(sessionId))
                        {
                            context.RejectPrincipal();
                        }

                        return Task.CompletedTask;
                    };

                options.Events.OnRedirectToLogin =
                    context =>
                    {
                        context.Response.StatusCode =
                            StatusCodes.Status401Unauthorized;

                        return Task.CompletedTask;
                    };

                options.Events.OnRedirectToAccessDenied =
                    context =>
                    {
                        context.Response.StatusCode =
                            StatusCodes.Status403Forbidden;

                        return Task.CompletedTask;
                    };
            });

        services.AddAuthorization(options =>
        {
            var gmPolicy =
                new AuthorizationPolicyBuilder()
                    .RequireAuthenticatedUser()
                    .RequireRole(GmRole)
                    .Build();

            options.DefaultPolicy = gmPolicy;

            options.FallbackPolicy = gmPolicy;

            options.AddPolicy(
                LocalDisplayPolicy,
                policy => policy.RequireAssertion(
                    context =>
                        context.Resource is HttpContext http &&
                        IsLocalDisplay(http)
                )
            );

            options.AddPolicy(
                DisplayOrGmPolicy,
                policy => policy.RequireAssertion(
                    context =>
                        context.User.IsInRole(GmRole) ||
                        (
                            context.Resource is HttpContext http &&
                            IsLocalDisplay(http)
                        )
                )
            );
        });

        return services;
    }

    public static WebApplication UseDeviceRequestProtection(
        this WebApplication app)
    {
        app.Use(async (context, next) =>
        {
            if (context.Connection.LocalPort == DisplayPort &&
                !IsLocalDisplay(context))
            {
                context.Response.StatusCode =
                    StatusCodes.Status403Forbidden;

                return;
            }

            context.Response.Headers["X-Frame-Options"] =
                "DENY";

            context.Response.Headers["X-Content-Type-Options"] =
                "nosniff";

            var isApi =
                context.Request.Path.StartsWithSegments("/api");

            var isHub =
                context.Request.Path.StartsWithSegments("/hubs");

            if (isApi || isHub)
            {
                context.Response.OnStarting(() =>
                {
                    context.Response.Headers.CacheControl =
                        "no-store";

                    return Task.CompletedTask;
                });

                if (isApi)
                {
                    context.Response.Headers[
                        "Cross-Origin-Resource-Policy"
                    ] = "same-origin";
                }

                if (!IsAllowedOrigin(context, app.Environment))
                {
                    context.Response.StatusCode =
                        StatusCodes.Status403Forbidden;

                    return;
                }
            }

            var isRead =
                HttpMethods.IsGet(context.Request.Method) ||
                HttpMethods.IsHead(context.Request.Method);

            if (isApi &&
                !isRead &&
                context.Request.Headers["X-DreamGrid-Request"]
                    .ToString() != "1")
            {
                context.Response.StatusCode =
                    StatusCodes.Status403Forbidden;

                return;
            }

            await next(context);
        });

        return app;
    }

    private static bool IsAllowedOrigin(
        HttpContext context,
        IWebHostEnvironment environment)
    {
        if (!context.Request.Headers.TryGetValue(
                "Origin",
                out var origin))
        {
            // Native and command-line clients may omit Origin.

            return true;
        }

        var expected =
            $"{context.Request.Scheme}://{context.Request.Host}";

        if (string.Equals(
                origin.ToString(),
                expected,
                StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Allow the existing local Vite development proxy.

        return environment.IsDevelopment() &&
               context.Connection.LocalPort == GmPort &&
               context.Connection.RemoteIpAddress is { } remote &&
               IPAddress.IsLoopback(remote) &&
               string.Equals(
                   origin.ToString(),
                   "http://localhost:5173",
                   StringComparison.OrdinalIgnoreCase
               );
    }
}
