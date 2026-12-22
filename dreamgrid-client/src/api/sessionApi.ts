import { apiFetch, apiJson } from './httpClient'

import type { GameSession, SessionStatusAction, SessionQueueInput } from '../types/session'

export function getSessions(signal?: AbortSignal): Promise<GameSession[]> {
    return apiJson<GameSession[]>('/api/sessions', {
        signal,
        cache: 'no-store',
    })
}

export function createSession(name: string): Promise<{ id: string }> {
    return apiJson<{ id: string }>('/api/sessions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
    })
}

export async function changeSessionStatus(id: string, action: SessionStatusAction): Promise<void> {
    await apiFetch(`/api/sessions/${encodeURIComponent(id)}/status/${action}`, {
        method: 'POST',
    })
}

export async function updateSessionQueue(id: string, input: SessionQueueInput): Promise<void> {
    await apiFetch(`/api/sessions/${encodeURIComponent(id)}/queue`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
    })
}

export async function deleteSession(id: string): Promise<void> {
    await apiFetch(`/api/sessions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    })
}
