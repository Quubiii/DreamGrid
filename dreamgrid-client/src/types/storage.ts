export type StorageStatus = 'Healthy' | 'Warning' | 'Critical'

export interface StorageDisk {
    totalBytes: number
    usedBytes: number
    availableBytes: number
    uploadTemporaryAvailableBytes: number
    minimumFreeBytes: number
    lowStorageWarningBytes: number
    canAcceptUpload: boolean
    status: StorageStatus
}

export interface StorageUsage {
    assetCount: number
    registeredOriginalBytes: number
    registeredThumbnailBytes: number
    originalBytes: number
    thumbnailBytes: number
    temporaryBytes: number
    databaseBytes: number
    otherDataBytes: number
    totalBytes: number
}

export interface StorageIssue {
    code: string
    entry: string
    message: string
}

export interface StorageIntegrity {
    isConsistent: boolean
    issueCount: number
    issues: StorageIssue[]
}

export interface StorageResponse {
    disk: StorageDisk
    usage: StorageUsage
    integrity: StorageIntegrity
    checkedAt: string
}
