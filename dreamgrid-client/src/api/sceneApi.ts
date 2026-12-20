import { apiFetch, apiJson } from './httpClient'

import type { Scene, CreateSceneInput, UpdateSceneInput, DuplicateSceneInput } from '../types/scene'

export function getScenes(signal?: AbortSignal): Promise<Scene[]> {
    return apiJson<Scene[]>('/api/scenes', {
        signal,
        cache: 'no-store',
    })
}

export function getScene(id: string, signal?: AbortSignal): Promise<Scene> {
    return apiJson<Scene>(`/api/scenes/${encodeURIComponent(id)}`, {
        signal,
        cache: 'no-store',
    })
}

export function createScene(input: CreateSceneInput): Promise<Scene> {
    return apiJson<Scene>('/api/scenes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
    })
}

export function updateScene(id: string, input: UpdateSceneInput): Promise<Scene> {
    return apiJson<Scene>(`/api/scenes/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
    })
}

export function duplicateScene(id: string, input: DuplicateSceneInput): Promise<Scene> {
    return apiJson<Scene>(`/api/scenes/${encodeURIComponent(id)}/duplicate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
    })
}

export async function deleteScene(id: string): Promise<void> {
    await apiFetch(`/api/scenes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    })
}
