import { apiJson } from './httpClient'

import type { Asset, AssetCategory, AssetSort, SortDirection } from '../types/asset'

import type {
    UpdateAssetInput,
    AssetUsageResponse,
    AssetDeletionPreview,
    AssetDeletionResponse,
} from '../types/asset'

export interface AssetListParams {
    offset: number
    limit: number
    search: string
    category: AssetCategory | ''
    sort: AssetSort
    direction: SortDirection
    unusedOnly: boolean
}

export interface UploadAssetInput {
    file: File
    name: string
    category: AssetCategory
}

export const assetCategories = [
    'Battlemap',
    'WorldMap',
    'Illustration',
    'Handout',
    'Background',
] as const satisfies readonly AssetCategory[]

export const MAX_ASSET_FILE_SIZE = 10 * 1024 * 1024

export async function getAssets(params: AssetListParams, signal?: AbortSignal): Promise<Asset[]> {
    const query = new URLSearchParams({
        offset: String(params.offset),
        limit: String(params.limit),
        sort: params.sort,
        direction: params.direction,
        unusedOnly: String(params.unusedOnly),
    })

    if (params.search.trim()) {
        query.set('search', params.search.trim())
    }

    if (params.category) {
        query.set('category', params.category)
    }

    return apiJson<Asset[]>(`/api/assets?${query}`, {
        signal,
        cache: 'no-store',
    })
}

export function getAsset(id: string, signal?: AbortSignal): Promise<Asset> {
    return apiJson<Asset>(`/api/assets/${encodeURIComponent(id)}`, {
        signal,
        cache: 'no-store',
    })
}

export function uploadAsset(input: UploadAssetInput): Promise<Asset> {
    const formData = new FormData()

    formData.append('file', input.file)
    formData.append('name', input.name.trim())
    formData.append('category', input.category)

    return apiJson<Asset>('/api/assets/upload', {
        method: 'POST',
        body: formData,
    })
}

export function getAssetThumbnailUrl(id: string): string {
    return `/api/assets/${encodeURIComponent(id)}/thumbnail`
}

export function getAssetImageUrl(id: string): string {
    return `/api/assets/${encodeURIComponent(id)}/image`
}

export function getAssetDownloadUrl(id: string): string {
    return `/api/assets/${encodeURIComponent(id)}/download`
}

export function updateAsset(
    id: string,
    input: UpdateAssetInput,
): Promise<Asset> {
    return apiJson<Asset>(
        `/api/assets/${encodeURIComponent(id)}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(input),
        },
    )
}

export function getAssetUsage(
    id: string,
    signal?: AbortSignal,
): Promise<AssetUsageResponse> {
    return apiJson<AssetUsageResponse>(
        `/api/assets/${encodeURIComponent(id)}/usage`,
        {
            signal,
            cache: 'no-store',
        },
    )
}

export function previewAssetDeletion(
    assetIds: string[],
    signal?: AbortSignal,
): Promise<AssetDeletionPreview> {
    return apiJson<AssetDeletionPreview>(
        '/api/assets/deletion-preview',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                assetIds,
                confirmed: false,
            }),
            signal,
            cache: 'no-store',
        },
    )
}

export function deleteAssets(
    assetIds: string[],
): Promise<AssetDeletionResponse> {
    return apiJson<AssetDeletionResponse>(
        '/api/assets/delete',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                assetIds,
                confirmed: true,
            }),
        },
    )
}