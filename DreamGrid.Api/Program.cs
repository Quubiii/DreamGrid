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

var database = app.Services.GetRequiredService<DreamGridDatabase>();

database.Initialize();

var assetDeletion = app.Services
    .GetRequiredService<AssetDeletionService>();

assetDeletion.RecoverPendingDeletions();

var storageManagement = app.Services
    .GetRequiredService<StorageManagementService>();

storageManagement.CleanupInterruptedUploads();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseRouting();

app.UseRateLimiter();

app.MapHealthEndpoints();
app.MapSceneEndpoints();
app.MapAssetEndpoints();
app.MapStorageEndpoints();
app.MapPresentationEndpoints();
app.MapDisplayFeedbackEndpoints();
app.MapCalibrationEndpoints();
app.MapGameSessionEndpoints();

app.MapHub<PresentationHub>("/hubs/presentation");

app.Run();
