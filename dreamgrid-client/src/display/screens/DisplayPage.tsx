import { InvalidHealthResponseError } from '../../api/healthApi'
import { ApiError } from '../../api/httpClient'

import { SystemScreen } from '../../features/system/components/SystemScreen'
import { useSystemHealth } from '../../features/system/hooks/useSystemHealth'

import { useEffect, useState } from 'react'

import { useAppearanceStore } from '../../stores/appearanceStore'

import type { SystemScreenState } from '../../features/system/types'

function resolveSystemScreen(health: ReturnType<typeof useSystemHealth>): SystemScreenState {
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

const DIAGNOSTICS_REVEAL_DELAY = 4000
const DIAGNOSTICS_STEP_DURATION = 500
const DIAGNOSTICS_RESULT_DURATION = 1300
const DIAGNOSTICS_SERVICE_COUNT = 3

export function DisplayPage() {
    const health = useSystemHealth()

    const appearance = useAppearanceStore(state => state.display)

    const [diagnosticsVisible, setDiagnosticsVisible] = useState(false)
    const [startupComplete, setStartupComplete] = useState(false)
    const [revealedServiceCount, setRevealedServiceCount] = useState(0)

    const playStartupSequence =
        appearance.animationsEnabled &&
        appearance.neonIntensity > 0 &&
        appearance.theme !== 'cloud' &&
        window.matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
            .matches

    const hasHealthResponse =
        health.isSuccess && health.isFetchedAfterMount && health.data !== undefined

    useEffect(() => {
        if (!playStartupSequence) {
            return
        }

        const timeout = window.setTimeout(() => {
            setDiagnosticsVisible(true)
        }, DIAGNOSTICS_REVEAL_DELAY)

        return () => window.clearTimeout(timeout)
    }, [playStartupSequence])

    useEffect(() => {
        if (!playStartupSequence || !diagnosticsVisible || !hasHealthResponse || startupComplete) {
            return
        }

        const allServicesRevealed = revealedServiceCount >= DIAGNOSTICS_SERVICE_COUNT

        const timeout = window.setTimeout(
            () => {
                if (allServicesRevealed) {
                    setStartupComplete(true)
                } else {
                    setRevealedServiceCount(count => count + 1)
                }
            },
            allServicesRevealed ? DIAGNOSTICS_RESULT_DURATION : DIAGNOSTICS_STEP_DURATION,
        )

        return () => window.clearTimeout(timeout)
    }, [
        playStartupSequence,
        diagnosticsVisible,
        hasHealthResponse,
        startupComplete,
        revealedServiceCount,
    ])

    const previewInitialization =
        import.meta.env.DEV &&
        new URLSearchParams(window.location.search).get('preview') === 'initializing'

    const systemState = resolveSystemScreen(health)

    const isStartingUp = playStartupSequence && !startupComplete

    const state =
        previewInitialization || (isStartingUp && hasHealthResponse) ? 'initializing' : systemState

    const currentHealth = hasHealthResponse ? health.data : undefined

    return (
        <SystemScreen
            state={state}
            health={currentHealth}
            isFetching={health.isFetching}
            onRetry={() => void health.refetch()}
            revealedServiceCount={isStartingUp ? revealedServiceCount : DIAGNOSTICS_SERVICE_COUNT}
        />
    )
}
