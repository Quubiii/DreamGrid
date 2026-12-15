import { apiJson } from './httpClient'
import type { HealthResponse } from '../types/health'

export function getHealth(
    signal?: AbortSignal,
): Promise<HealthResponse> {
    return apiJson<HealthResponse>('/api/health', {
        signal,
    })
}