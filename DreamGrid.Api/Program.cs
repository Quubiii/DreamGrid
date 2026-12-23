using System.Net;
using DreamGrid.Api.Endpoints;
using DreamGrid.Api.Hubs;
using DreamGrid.Api.Infrastructure.Imaging;
using DreamGrid.Api.Infrastructure.Persistence;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using DreamGrid.Api.Security;
using DreamGrid.Api.Services;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Infrastructure

builder.Services.AddOpenApi();
builder.Services.AddSignalR();
builder.Services.AddDeviceAccess();

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit =
        StorageCapacity.MaxRequestSize;

    options.MemoryBufferThreshold = 64 * 1024;

    options.ValueLengthLimit = 4096;

    options.ValueCountLimit = 8;
});

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize =
        StorageCapacity.MaxRequestSize;

    options.ListenLocalhost(
        DeviceAccess.GmPort
    );

    options.Listen(
        IPAddress.Loopback,
        DeviceAccess.DisplayPort
    );
});

// Rate limiting

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode =
        StatusCodes.Status429TooManyRequests;

    options.AddConcurrencyLimiter(
        "asset-upload",
        limiter =>
        {
            limiter.PermitLimit = 1;
            limiter.QueueLimit = 0;
        }
    );

    options.AddFixedWindowLimiter(
        "auth-login",
        limiter =>
        {
            limiter.PermitLimit = 8;

            limiter.Window =
                TimeSpan.FromMinutes(1);

            limiter.QueueLimit = 0;

            limiter.AutoReplenishment = true;
        }
    );
});

// Application services

builder.Services.AddSingleton<AssetStorage>();
builder.Services.AddSingleton<DreamGridDatabase>();
builder.Services.AddSingleton<IAssetRepository, SqliteAssetRepository>();
builder.Services.AddSingleton<ImageProcessor>();
builder.Services.AddSingleton<StorageCapacity>();
builder.Services.AddSingleton<AssetService>();
builder.Services.AddSingleton<StorageManagementService>();
builder.Services.AddSingleton<ISceneRepository, SqliteSceneRepository>();
builder.Services.AddSingleton<SceneService>();
builder.Services.AddSingleton<PresentationService>();
builder.Services.AddSingleton<PresentationNotifier>();
builder.Services.AddSingleton<DisplayFeedbackService>();
builder.Services.AddSingleton<CalibrationService>();
builder.Services.AddSingleton<CalibrationProfileRepository>();
builder.Services.AddSingleton<AssetDeletionRepository>();
builder.Services.AddSingleton<AssetDeletionService>();
builder.Services.AddSingleton<SystemHealthService>();
builder.Services.AddSingleton<GameSessionService>();
builder.Services.AddSingleton<DeviceSettingsService>();

var app = builder.Build();

app.Services.GetRequiredService<AccessSessionService>();

// Database initialization

var database = app.Services
    .GetRequiredService<DreamGridDatabase>();

database.Initialize();

// Storage recovery

var assetDeletion = app.Services
    .GetRequiredService<AssetDeletionService>();

assetDeletion.RecoverPendingDeletions();

var storageManagement = app.Services
    .GetRequiredService<StorageManagementService>();

storageManagement.CleanupInterruptedUploads();

// Development tools

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Static frontend

var staticFileOptions = new StaticFileOptions
{
    OnPrepareResponse = context =>
    {
        if (string.Equals(
                context.File.Name,
                "index.html",
                StringComparison.OrdinalIgnoreCase))
        {
            context.Context.Response.Headers.CacheControl =
                "no-cache";
        }
    }
};

app.UseDeviceRequestProtection();
app.UseStaticFiles(staticFileOptions);

// Middleware

app.UseRouting();

app.UseAuthentication();

app.UseAuthorization();

app.UseRateLimiter();

// REST API

app.MapHealthEndpoints();
app.MapSceneEndpoints();
app.MapAssetEndpoints();
app.MapStorageEndpoints();
app.MapPresentationEndpoints();
app.MapDisplayFeedbackEndpoints();
app.MapCalibrationEndpoints();
app.MapGameSessionEndpoints();
app.MapAuthEndpoints();
app.MapDeviceSettingsEndpoints();

// Real-time communication

app.MapHub<PresentationHub>(
    "/hubs/presentation",
    options =>
    {
        options.CloseOnAuthenticationExpiration =
            true;
    }
).RequireAuthorization(
    DeviceAccess.DisplayOrGmPolicy
);
// SPA routing

app.MapGet("/", (HttpContext context) =>
{
    var destination = DeviceAccess.IsLocalDisplay(context)
        ? "/display"
        : "/admin";

    return Results.Redirect(destination);
}).AllowAnonymous();

app.MapFallbackToFile(
    "/admin/{*path:nonfile}",
    "index.html",
    staticFileOptions
).AllowAnonymous();

app.MapFallbackToFile(
    "/display/{*path:nonfile}",
    "index.html",
    staticFileOptions
).RequireAuthorization(
    DeviceAccess.LocalDisplayPolicy
);

app.Run();
