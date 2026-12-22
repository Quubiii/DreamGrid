import { apiFetch, apiJson } from './httpClient'

import type {
    PresentationState,
    DisplayFeedback,
    DisplayFeedbackInput,
    LiveFogOfWarInput,
} from '../types/presentation'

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

export function updateLiveFogOfWar(input: LiveFogOfWarInput): Promise<PresentationState> {
    return apiJson<PresentationState>('/api/presentation/fog-of-war', {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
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

export function getDisplays(signal?: AbortSignal): Promise<DisplayFeedback[]> {
    return apiJson<DisplayFeedback[]>('/api/presentation/displays', {
        signal,
        cache: 'no-store',
    })
}

export async function reportDisplay(
    input: DisplayFeedbackInput,
    signal?: AbortSignal,
): Promise<void> {
    await apiFetch('/api/presentation/displays', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
        signal,
    })
}
