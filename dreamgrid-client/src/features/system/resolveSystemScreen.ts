import { InvalidHealthResponseError } from '../../api/healthApi'
import { ApiError } from '../../api/httpClient'

import type { useSystemHealth } from './hooks/useSystemHealth'
import type { SystemScreenState } from './types'

export function resolveSystemScreen(health: ReturnType<typeof useSystemHealth>): SystemScreenState {
    if (health.isPending || (!health.isFetchedAfterMount && health.isFetching)) {
        return 'initializing'
    }

    if (health.isError) {
        const error = health.error

        if (error instanceof InvalidHealthResponseError || error instanceof SyntaxError) {
            return 'system-error'
        }

        if (
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500 &&
            error.status !== 408
        ) {
            return 'system-error'
        }

        return 'connection-lost'
    }

    if (!health.data) {
        return 'initializing'
    }

    const { status, checks } = health.data

    const isOperational = status === 'Online' && checks.api && checks.database && checks.storage

    return isOperational ? 'welcome' : 'system-error'
}
