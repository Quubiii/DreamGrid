using DreamGrid.Api.Endpoints;
using DreamGrid.Api.Infrastructure.Repositories;
using DreamGrid.Api.Infrastructure.Storage;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.AddSignalR();

builder.Services.AddSingleton<ISceneRepository, InMemorySceneRepository>();
builder.Services.AddSingleton<InMemoryMapStorage>();

var app = builder.Build();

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