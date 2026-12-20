import { HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr'

import { getPresentation } from './presentationApi'

import type { PresentationConnectionStatus, PresentationState } from '../types/presentation'

const RETRY_DELAY = 3_000
const REFRESH_INTERVAL = 15_000

interface PresentationListeners {
    onState: (state: PresentationState) => void
    onStatus: (status: PresentationConnectionStatus) => void
}

export function subscribeToPresentation(listeners: PresentationListeners): () => void {
    let disposed = false
    let lastRevision = -1

    let retryTimer: number | undefined
    let refreshController: AbortController | undefined

    const connection = new HubConnectionBuilder()
        .withUrl('/hubs/presentation')
        .withAutomaticReconnect([0, 1_000, 3_000, 5_000, 10_000])
        .configureLogging(LogLevel.Warning)
        .build()

    function updateStatus(status: PresentationConnectionStatus) {
        if (!disposed) {
            listeners.onStatus(status)
        }
    }

    function acceptState(state: PresentationState) {
        if (disposed || state.revision <= lastRevision) {
            return
        }

        lastRevision = state.revision

        listeners.onState(state)
    }

    async function refreshState() {
        if (disposed) {
            return
        }

        refreshController?.abort()

        const controller = new AbortController()

        refreshController = controller

        try {
            const state = await getPresentation(controller.signal)

            if (!controller.signal.aborted) {
                acceptState(state)
            }
        } catch {
            // Preserve the last known presentation state.
            // A later refresh will attempt to synchronize again.
        } finally {
            if (refreshController === controller) {
                refreshController = undefined
            }
        }
    }

    function scheduleRetry() {
        if (disposed || retryTimer !== undefined) {
            return
        }

        retryTimer = window.setTimeout(() => {
            retryTimer = undefined

            void start()
        }, RETRY_DELAY)
    }

    async function start() {
        if (disposed || connection.state !== HubConnectionState.Disconnected) {
            return
        }

        updateStatus('connecting')

        try {
            await connection.start()

            if (disposed) {
                return
            }

            updateStatus('connected')

            await refreshState()
        } catch {
            if (disposed) {
                return
            }

            updateStatus('disconnected')

            scheduleRetry()
        }
    }

    connection.on('PresentationChanged', (state: PresentationState) => {
        acceptState(state)
    })

    connection.onreconnecting(() => {
        updateStatus('reconnecting')
    })

    connection.onreconnected(() => {
        updateStatus('connected')

        void refreshState()
    })

    connection.onclose(() => {
        if (disposed) {
            return
        }

        updateStatus('disconnected')

        scheduleRetry()
    })

    const refreshTimer = window.setInterval(() => {
        if (!refreshController) {
            void refreshState()
        }
    }, REFRESH_INTERVAL)

    void refreshState()
    void start()

    return () => {
        disposed = true

        window.clearInterval(refreshTimer)

        if (retryTimer !== undefined) {
            window.clearTimeout(retryTimer)
        }

        refreshController?.abort()

        connection.off('PresentationChanged')

        void connection.stop().catch(() => {
            // The connection may already be stopped.
        })
    }
}
