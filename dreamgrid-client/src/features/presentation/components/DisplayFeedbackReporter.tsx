import { useEffect } from 'react'

import { reportDisplay } from '../../../api/presentationApi'

import type { DisplayRenderStatus } from '../../../types/presentation'

const HEARTBEAT_INTERVAL = 3_000
const REQUEST_TIMEOUT = 2_500

let displayId: string | undefined
let sequence = 0

interface DisplayFeedbackReporterProps {
    revision: number
    renderedRevision: number | null
    status: DisplayRenderStatus
    calibrationDiameter?: number
}

function getDisplayId(): string {
    if (displayId) {
        return displayId
    }

    const bytes = crypto.getRandomValues(new Uint8Array(16))

    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

    displayId = [
        hex.slice(0, 8),
        hex.slice(8, 12),
        hex.slice(12, 16),
        hex.slice(16, 20),
        hex.slice(20),
    ].join('-')

    return displayId
}

export function DisplayFeedbackReporter({
    revision,
    renderedRevision,
    status,
    calibrationDiameter,
}: DisplayFeedbackReporterProps) {
    useEffect(() => {
        let disposed = false

        let interval: number | undefined
        let secondFrame: number | undefined
        let controller: AbortController | undefined

        async function send() {
            if (disposed || controller) {
                return
            }

            const request = new AbortController()

            controller = request

            const timeout = window.setTimeout(() => request.abort(), REQUEST_TIMEOUT)

            try {
                await reportDisplay(
                    {
                        displayId: getDisplayId(),
                        sequence: ++sequence,
                        revision,
                        renderedRevision,
                        status,
                        geometry: {
                            viewportWidth: window.innerWidth,
                            viewportHeight: window.innerHeight,
                            devicePixelRatio: Math.round(window.devicePixelRatio * 1000) / 1000,
                        },
                        calibrationDiameter: calibrationDiameter ?? null,
                    },
                    request.signal,
                )
            } catch {
                // Retry during the next heartbeat.
            } finally {
                window.clearTimeout(timeout)

                controller = undefined
            }
        }

        const firstFrame = window.requestAnimationFrame(() => {
            secondFrame = window.requestAnimationFrame(() => {
                if (disposed) {
                    return
                }

                void send()

                interval = window.setInterval(() => void send(), HEARTBEAT_INTERVAL)
            })
        })

        return () => {
            disposed = true

            controller?.abort()

            window.cancelAnimationFrame(firstFrame)

            if (secondFrame !== undefined) {
                window.cancelAnimationFrame(secondFrame)
            }

            if (interval !== undefined) {
                window.clearInterval(interval)
            }
        }
    }, [revision, renderedRevision, status, calibrationDiameter])

    return null
}
