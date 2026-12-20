namespace DreamGrid.Api.Contracts.Storage;

public sealed record StorageResponse(
    StorageDiskResponse Disk,
    StorageUsageResponse Usage,
    StorageIntegrityResponse Integrity,
    DateTimeOffset CheckedAt
);

public sealed record StorageDiskResponse(
    long TotalBytes,
    long UsedBytes,
    long AvailableBytes,
    long UploadTemporaryAvailableBytes,
    long MinimumFreeBytes,
    long LowStorageWarningBytes,
    bool CanAcceptUpload,
    string Status
);

public sealed record StorageUsageResponse(
    int AssetCount,
    long RegisteredOriginalBytes,
    long RegisteredThumbnailBytes,
    long OriginalBytes,
    long ThumbnailBytes,
    long TemporaryBytes,
    long DatabaseBytes,
    long OtherDataBytes
)
{
    public long TotalBytes =>
        OriginalBytes +
        ThumbnailBytes +
        TemporaryBytes +
        DatabaseBytes +
        OtherDataBytes;
}

public sealed record StorageIntegrityResponse(
    bool IsConsistent,
    int IssueCount,
    IReadOnlyList<StorageIssueResponse> Issues
);

public sealed record StorageIssueResponse(
    string Code,
    string Entry,
    string Message
);
