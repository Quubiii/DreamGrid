using DreamGrid.Api.Endpoints;
using DreamGrid.Api.Hubs;
using DreamGrid.Api.Infrastructure.Imaging;
using DreamGrid.Api.Infrastructure.Persistence;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using DreamGrid.Api.Services;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

// Infrastructure

builder.Services.AddOpenApi();
builder.Services.AddSignalR();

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

var app = builder.Build();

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

app.UseStaticFiles(staticFileOptions);

// Middleware

app.UseRouting();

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

// Real-time communication

app.MapHub<PresentationHub>("/hubs/presentation");

// SPA routing

app.MapGet("/", () => Results.Redirect("/admin"));

app.MapFallbackToFile(
    "/admin/{*path:nonfile}",
    "index.html",
    staticFileOptions
);

app.MapFallbackToFile(
    "/display/{*path:nonfile}",
    "index.html",
    staticFileOptions
);

app.Run();
