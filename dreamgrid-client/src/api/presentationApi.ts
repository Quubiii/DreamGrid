import { apiJson } from './httpClient'

import type { PresentationState } from '../types/presentation'

export function getPresentation(signal?: AbortSignal): Promise<PresentationState> {
    return apiJson<PresentationState>('/api/presentation', {
        signal,
        cache: 'no-store',
    })
}

export function publishScene(sceneId: string): Promise<PresentationState> {
    return apiJson<PresentationState>(`/api/presentation/publish/${encodeURIComponent(sceneId)}`, {
        method: 'POST',
    })
}

export function setBlackout(enabled: boolean): Promise<PresentationState> {
    return apiJson<PresentationState>('/api/presentation/blackout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled }),
    })
}

export function showWelcome(): Promise<PresentationState> {
    return apiJson<PresentationState>('/api/presentation/welcome', {
        method: 'POST',
    })
}
