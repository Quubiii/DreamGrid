using DreamGrid.Api.Domain.Entities;
using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;
using DreamGrid.Api.Infrastructure.Repositories;

namespace DreamGrid.Api.Services;

public sealed class SceneService
{
    private readonly ISceneRepository _sceneRepository;
    private readonly IAssetRepository _assetRepository;
    private readonly ILogger<SceneService> _logger;

    public SceneService(
        ISceneRepository sceneRepository,
        IAssetRepository assetRepository,
        ILogger<SceneService> logger)
    {
        _sceneRepository = sceneRepository;
        _assetRepository = assetRepository;
        _logger = logger;
    }

    public Scene? Update(
        Guid id,
        string name,
        Guid? assetId,
        PresentationMode presentationMode,
        SceneConfiguration configuration,
        string? gmNotes,
        bool preserveFogOfWar = true)
    {
        var scene = _sceneRepository.GetById(id);

        if (scene is null)
        {
            return null;
        }

        EnsureAssetExists(assetId);

        if (preserveFogOfWar)
        {
            configuration = new SceneConfiguration(
                configuration.Transform,
                configuration.BackgroundColor,
                configuration.FrameColor,
                configuration.FrameWidth,
                configuration.Grid,
                scene.Configuration.FogOfWar
            );
        }

        scene.Rename(name);

        scene.ChangePresentation(
            assetId,
            presentationMode,
            configuration
        );

        scene.UpdateGmNotes(gmNotes);

        if (!_sceneRepository.Update(scene))
        {
            return null;
        }

        _logger.LogInformation(
            "Scene {SceneId} updated.",
            scene.Id
        );

        return scene;
    }

    public Scene? Duplicate(Guid id, string name)
    {
        var source = _sceneRepository.GetById(id);

        if (source is null)
        {
            return null;
        }

        EnsureAssetExists(source.AssetId);

        var duplicate = source.Duplicate(name);

        _sceneRepository.Add(duplicate);

        _logger.LogInformation(
            "Scene {SourceSceneId} duplicated as {SceneId}.",
            source.Id,
            duplicate.Id
        );

        return duplicate;
    }

    private void EnsureAssetExists(Guid? assetId)
    {
        if (assetId is Guid id &&
            _assetRepository.GetById(id) is null)
        {
            throw new KeyNotFoundException(
                "Asset not found."
            );
        }
    }
}
