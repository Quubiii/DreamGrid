import { apiJson } from './httpClient'

import type { DisplayGeometry } from '../types/presentation'

export interface CalibrationProfile {
    diameter: number
    spacing: number
    cellSize: number
    geometry: DisplayGeometry
    calibratedAt: string
}

export interface CalibrationState {
    active: boolean
    diameter: number
    profile: CalibrationProfile | null
}

export type CalibrationCommand =
    | 'start'
    | 'stop'
    | 'reset'
    | -10
    | -1
    | 1
    | 10
    | {
          diameter: number
          spacing: number
      }

export function getCalibration(signal?: AbortSignal): Promise<CalibrationState> {
    return apiJson<CalibrationState>('/api/calibration', {
        signal,
        cache: 'no-store',
    })
}

export function changeCalibration(command: CalibrationCommand): Promise<CalibrationState> {
    if (typeof command === 'object') {
        return apiJson<CalibrationState>('/api/calibration/confirm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(command),
        })
    }

    const path =
        typeof command === 'number'
            ? `/api/calibration/adjust/${command}`
            : `/api/calibration/${command}`

    return apiJson<CalibrationState>(path, {
        method: 'POST',
    })
}

export function sameDisplayGeometry(a: DisplayGeometry, b: DisplayGeometry): boolean {
    return (
        a.viewportWidth === b.viewportWidth &&
        a.viewportHeight === b.viewportHeight &&
        a.devicePixelRatio === b.devicePixelRatio
    )
}
