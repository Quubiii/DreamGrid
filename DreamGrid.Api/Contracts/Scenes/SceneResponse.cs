using DreamGrid.Api.Domain.Entities;

namespace DreamGrid.Api.Contracts.Scenes;

public sealed record SceneResponse(
    Guid Id,
    string Name,
    Guid? AssetId,
    string PresentationMode,
    DateTimeOffset CreatedAt,
    SceneConfigurationResponse Configuration,
    string GmNotes
)
{
    public static SceneResponse FromScene(Scene scene)
    {
        return new SceneResponse(
            scene.Id,
            scene.Name,
            scene.AssetId,
            scene.PresentationMode.ToString(),
            scene.CreatedAt,
            SceneConfigurationResponse.FromConfiguration(
                scene.Configuration
            ),
            scene.GmNotes
        );
    }
}
