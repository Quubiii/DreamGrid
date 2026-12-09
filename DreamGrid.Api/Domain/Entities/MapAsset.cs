namespace DreamGrid.Api.Domain.Entities;

public sealed class MapAsset
{
    public Guid Id { get; }
    public string Name { get; }
    public string OriginalFileName { get; }
    
    public int Width { get; }
    public int Height { get; }
    
    public DateTimeOffset CreatedAt { get; }

    public MapAsset(string name, string originalFileName, int width, int height)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentNullException.ThrowIfNullOrWhiteSpace(originalFileName);

        if (width <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(width));
        }

        if (height <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(height));
        }
        
        Id = Guid.NewGuid();
        Name = name.Trim();
        OriginalFileName = originalFileName;
        Width = width;
        Height = height;
        CreatedAt = DateTimeOffset.UtcNow;
    }
    
    public double AspectRatio => (double)Width / Height;
}