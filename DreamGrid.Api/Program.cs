using DreamGrid.Api.Endpoints;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;
using DreamGrid.Api.Infrastructure.Persistence;
using DreamGrid.Api.Infrastructure.Imaging;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddSignalR();

builder.Services.AddSingleton<ISceneRepository, InMemorySceneRepository>();
builder.Services.AddSingleton<InMemoryMapStorage>();
builder.Services.AddSingleton<AssetStorage>();
builder.Services.AddSingleton<DreamGridDatabase>();
builder.Services.AddSingleton<IAssetRepository, SqliteAssetRepository>();
builder.Services.AddSingleton<ImageProcessor>();

var app = builder.Build();

var database = app.Services.GetRequiredService<DreamGridDatabase>();

database.Initialize();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/api/health", () => new
{
    Name = "DREAM//GRID",
    Status = "Online",
    Version = "0.1.0"
});

app.MapSceneEndpoints();
app.MapMapEndpoints();

app.Run();