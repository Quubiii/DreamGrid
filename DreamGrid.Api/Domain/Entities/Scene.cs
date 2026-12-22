using DreamGrid.Api.Domain.Enums;
using DreamGrid.Api.Domain.ValueObjects;

namespace DreamGrid.Api.Domain.Entities;

public sealed class Scene
{
    public const int MaxNameLength = 120;
    public const int MaxNotesLength = 10000;

    public Guid Id
    {
        get;
    }

    public string Name
    {
        get; private set;
    }

    public Guid? AssetId
    {
        get; private set;
    }

    public PresentationMode PresentationMode
    {
        get; private set;
    }

    public DateTimeOffset CreatedAt
    {
        get;
    }

    public SceneConfiguration Configuration
    {
        get; private set;
    } =
        SceneConfiguration.Default;

    public string GmNotes { get; private set; } = string.Empty;

    public Scene(
        string name,
        Guid? assetId,
        PresentationMode presentationMode)
        : this(
            Guid.NewGuid(),
            name,
            assetId,
            presentationMode,
            DateTimeOffset.UtcNow)
    {
    }

    internal Scene(
        Guid id,
        string name,
        Guid? assetId,
        PresentationMode presentationMode,
        DateTimeOffset createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Scene ID cannot be empty.",
                nameof(id)
            );
        }

        ValidatePresentation(assetId, presentationMode);

        Id = id;
        Name = ValidateName(name);
        AssetId = assetId;
        PresentationMode = presentationMode;
        CreatedAt = createdAt.ToUniversalTime();
    }

    public void Rename(string name)
    {
        Name = ValidateName(name);
    }

    public void ChangePresentation(
        Guid? assetId,
        PresentationMode presentationMode,
        SceneConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        ValidatePresentation(assetId, presentationMode);

        if (
            AssetId != assetId &&
            configuration.FogOfWar.HasSettings
        )
        {
            throw new ArgumentException(
                "Clear fog-of-war configuration before changing the asset."
            );
        }

        ValidateFog(presentationMode, configuration);

        AssetId = assetId;
        PresentationMode = presentationMode;
        Configuration = configuration;
    }

    public void Configure(SceneConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        ValidateFog(PresentationMode, configuration);

        Configuration = configuration;
    }

    public void UpdateGmNotes(string? notes)
    {
        notes ??= string.Empty;

        if (notes.Length > MaxNotesLength)
        {
            throw new ArgumentException(
                "GM notes are too long.",
                nameof(notes)
            );
        }

        GmNotes = notes;
    }

    public Scene Duplicate(string name)
    {
        var duplicate = new Scene(
            name,
            AssetId,
            PresentationMode
        );

        duplicate.Configure(Configuration);
        duplicate.UpdateGmNotes(GmNotes);

        return duplicate;
    }

    private static void ValidatePresentation(
        Guid? assetId,
        PresentationMode presentationMode)
    {
        if (!Enum.IsDefined(presentationMode))
        {
            throw new ArgumentOutOfRangeException(
                nameof(presentationMode)
            );
        }

        if (assetId == Guid.Empty)
        {
            throw new ArgumentException(
                "Asset ID cannot be empty.",
                nameof(assetId)
            );
        }

        if (
            presentationMode != PresentationMode.Ambient &&
            assetId is null
        )
        {
            throw new ArgumentException(
                "An asset is required for this presentation mode.",
                nameof(assetId)
            );
        }
    }

    private static void ValidateFog(
        PresentationMode mode,
        SceneConfiguration configuration)
    {
        if (
            mode is not (
                PresentationMode.Battlemap or
                PresentationMode.WorldMap
            ) &&
            configuration.FogOfWar.HasSettings
        )
        {
            throw new ArgumentException(
                "Fog of war is not supported in this presentation mode."
            );
        }
    }

    private static string ValidateName(string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        name = name.Trim();

        if (name.Length > MaxNameLength)
        {
            throw new ArgumentException(
                "Scene name is too long.",
                nameof(name)
            );
        }

        return name;
    }
}
