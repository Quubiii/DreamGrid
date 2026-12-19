export type AssetCategory = 'Battlemap' | 'WorldMap' | 'Illustration' | 'Handout' | 'Background'

export type AssetSort = 'createdAt' | 'name' | 'size'

export type SortDirection = 'asc' | 'desc'

export interface Asset {
    id: string
    name: string
    originalFileName: string
    category: AssetCategory
    contentType: string
    width: number
    height: number
    fileSize: number
    thumbnailSize: number
    totalSize: number
    aspectRatio: number
    createdAt: string
}

export interface UpdateAssetInput {
    name: string
    category: AssetCategory
}

export interface AssetSceneReference {
    id: string
    name: string
}

export interface AssetUsageResponse {
    id: string
    name: string | null
    totalBytes: number
    scenes: AssetSceneReference[]
    canDelete: boolean
    blockedReason: string | null
}

export interface AssetDeletionPreview {
    assets: AssetUsageResponse[]
    canDelete: boolean
    estimatedRecoverableBytes: number
}

export interface AssetDeletionResponse {
    preview: AssetDeletionPreview
    accepted: boolean
    pendingAssetIds: string[]
    completed: boolean
}
