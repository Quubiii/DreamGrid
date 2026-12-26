import { apiFetch, apiJson } from './httpClient'

export interface AuthStatus {
    authenticated: boolean
}

export interface LocalAccessState extends AuthStatus {
    username: string | null
    password: string | null
    networkName: string | null
    adminUrl: string | null
}

export interface LoginInput {
    username: string
    password: string
}

export function getAuthStatus(signal?: AbortSignal): Promise<AuthStatus> {
    return apiJson<AuthStatus>('/api/auth/status', {
        signal,
        cache: 'no-store',
    })
}

export function login(input: LoginInput): Promise<AuthStatus> {
    return apiJson<AuthStatus>('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
    })
}

export async function logout(): Promise<void> {
    await apiFetch('/api/auth/logout', {
        method: 'POST',
    })
}

export function getLocalAccessState(signal?: AbortSignal): Promise<LocalAccessState> {
    return apiJson<LocalAccessState>('/api/auth/display', {
        signal,
        cache: 'no-store',
    })
}

export async function recoverAccess(): Promise<void> {
    await apiFetch('/api/auth/recover', {
        method: 'POST',
    })
}
