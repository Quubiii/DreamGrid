namespace DreamGrid.Api.Infrastructure.Imaging;

public sealed record ImageProcessingResult(
    string ContentType,
    int Width,
    int Height,
    long ThumbnailSize
);
