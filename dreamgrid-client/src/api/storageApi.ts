import { apiJson } from './httpClient'

import type { StorageResponse } from '../types/storage'

export function getStorage(signal?: AbortSignal): Promise<StorageResponse> {
    return apiJson<StorageResponse>('/api/storage', {
        signal,
        cache: 'no-store',
    })
}
