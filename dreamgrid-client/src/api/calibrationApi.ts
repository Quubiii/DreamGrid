import { apiJson } from './httpClient'

export interface CalibrationState {
    active: boolean
    diameter: number
}

export type CalibrationCommand = 'start' | 'stop' | -10 | -1 | 1 | 10

export function getCalibration(signal?: AbortSignal): Promise<CalibrationState> {
    return apiJson<CalibrationState>('/api/calibration', {
        signal,
        cache: 'no-store',
    })
}

export function changeCalibration(command: CalibrationCommand): Promise<CalibrationState> {
    const path =
        typeof command === 'number'
            ? `/api/calibration/adjust/${command}`
            : `/api/calibration/${command}`

    return apiJson<CalibrationState>(path, {
        method: 'POST',
    })
}
