import { useEffect, useState } from 'react'

import { SystemScreen } from '../../features/system/components/SystemScreen'
import { useSystemHealth } from '../../features/system/hooks/useSystemHealth'
import { resolveSystemScreen } from '../../features/system/resolveSystemScreen'

import { LiveSceneDisplay } from '../../features/presentation/components/LiveSceneDisplay'
import { usePresentation } from '../../features/presentation/hooks/usePresentation'

import { useAppearanceStore } from '../../stores/appearanceStore'

import { DisplayFeedbackReporter } from '../../features/presentation/components/DisplayFeedbackReporter'

const DIAGNOSTICS_REVEAL_DELAY = 4000
const DIAGNOSTICS_STEP_DURATION = 500
const DIAGNOSTICS_RESULT_DURATION = 1300
const DIAGNOSTICS_SERVICE_COUNT = 3

export function DisplayPage() {
    const health = useSystemHealth()
    const presentation = usePresentation()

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

    const presentationState = presentation.state

    const currentHealth = hasHealthResponse ? health.data : undefined

    if (!previewInitialization && presentationState && presentationState.mode !== 'Welcome') {
        return (
            <LiveSceneDisplay
                scene={presentationState.scene}
                blackout={presentationState.mode === 'Blackout'}
                revision={presentationState.revision}
            />
        )
    }

    const state =
        previewInitialization ||
        (isStartingUp && hasHealthResponse) ||
        (systemState === 'welcome' && presentationState === null)
            ? 'initializing'
            : systemState

    return (
        <>
            <SystemScreen
                state={state}
                health={currentHealth}
                isFetching={health.isFetching}
                onRetry={() => void health.refetch()}
                revealedServiceCount={
                    isStartingUp ? revealedServiceCount : DIAGNOSTICS_SERVICE_COUNT
                }
            />

            {!previewInitialization && presentationState?.mode === 'Welcome' && (
                <DisplayFeedbackReporter
                    revision={presentationState.revision}
                    renderedRevision={state === 'welcome' ? presentationState.revision : null}
                    status={state === 'welcome' ? 'Ready' : 'Loading'}
                />
            )}
        </>
    )
}
