import { apiJson } from './httpClient'

import type { HealthResponse } from '../types/health'

export class InvalidHealthResponseError extends Error {
    constructor() {
        super('Invalid system health response.')

        this.name = 'InvalidHealthResponseError'
    }
}

function isHealthResponse(value: unknown): value is HealthResponse {
    if (
        typeof value !== 'object' ||
        value === null ||
        !('name' in value) ||
        !('status' in value) ||
        !('version' in value) ||
        !('checks' in value)
    ) {
        return false
    }

    const { name, status, version, checks } = value

    return (
        typeof name === 'string' &&
        (status === 'Online' || status === 'Degraded') &&
        typeof version === 'string' &&
        typeof checks === 'object' &&
        checks !== null &&
        'api' in checks &&
        'database' in checks &&
        'storage' in checks &&
        typeof checks.api === 'boolean' &&
        typeof checks.database === 'boolean' &&
        typeof checks.storage === 'boolean'
    )
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
    const timeoutSignal = AbortSignal.timeout(8_000)

    const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

    const response = await apiJson<unknown>('/api/health', {
        signal: requestSignal,
        cache: 'no-store',
    })

    if (!isHealthResponse(response)) {
        throw new InvalidHealthResponseError()
    }

    return response
}
