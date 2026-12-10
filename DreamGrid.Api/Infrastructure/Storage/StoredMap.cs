namespace DreamGrid.Api.Infrastructure.Storage;

public sealed record StoredMap(
    byte[] Content, 
    string ContentType
);