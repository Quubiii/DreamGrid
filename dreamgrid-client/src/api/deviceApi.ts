import { apiJson } from './httpClient'

import type { AppearancePreferences } from '../themes/appearancePreferences'
import type { SupportedLanguage } from '../i18n/languagePreferences'

export interface DeviceSettings extends AppearancePreferences {
    language: SupportedLanguage
}

export const deviceSettingsQueryKey = ['device', 'settings'] as const

export function getDeviceSettings(signal?: AbortSignal): Promise<DeviceSettings> {
    return apiJson<DeviceSettings>('/api/device/settings', {
        signal,
        cache: 'no-store',
    })
}

export function updateDeviceSettings(settings: DeviceSettings): Promise<DeviceSettings> {
    return apiJson<DeviceSettings>('/api/device/settings', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
    })
}
