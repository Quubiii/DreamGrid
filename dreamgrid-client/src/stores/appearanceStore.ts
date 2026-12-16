import { create } from 'zustand'

import {
    appearanceStorageKeys,
    defaultAppearance,
    normalizeAppearance,
    readAppearancePreference,
    saveAppearancePreference,
} from '../themes/appearancePreferences'

import type {
    AppearancePreferences,
    AppearanceScope,
    ThemeId,
} from '../themes/appearancePreferences'

interface AppearanceState {
    admin: AppearancePreferences
    display: AppearancePreferences

    updatePreferences: (
        scope: AppearanceScope,
        changes: Partial<AppearancePreferences>,
    ) => void

    setTheme: (
        scope: AppearanceScope,
        theme: ThemeId,
    ) => void

    setNeonIntensity: (
        scope: AppearanceScope,
        intensity: number,
    ) => void

    setAnimationsEnabled: (
        scope: AppearanceScope,
        enabled: boolean,
    ) => void

    resetPreferences: (
        scope: AppearanceScope,
    ) => void

    resetAll: () => void
}

export const useAppearanceStore =
    create<AppearanceState>()((set, get) => ({
        admin: readAppearancePreference('admin'),
        display: readAppearancePreference('display'),

        updatePreferences: (scope, changes) => {
            const preferences = normalizeAppearance({
                ...get()[scope],
                ...changes,
            })

            set({
                [scope]: preferences,
            })

            saveAppearancePreference(
                scope,
                preferences,
            )
        },

        setTheme: (scope, theme) => {
            get().updatePreferences(scope, {
                theme,
            })
        },

        setNeonIntensity: (scope, intensity) => {
            get().updatePreferences(scope, {
                neonIntensity: intensity,
            })
        },

        setAnimationsEnabled: (scope, enabled) => {
            get().updatePreferences(scope, {
                animationsEnabled: enabled,
            })
        },

        resetPreferences: scope => {
            get().updatePreferences(scope, {
                ...defaultAppearance,
            })
        },

        resetAll: () => {
            get().resetPreferences('admin')
            get().resetPreferences('display')
        },
    }))

function synchronizeAppearance(
    event: StorageEvent,
): void {
    try {
        if (event.storageArea !== window.localStorage) {
            return
        }
    } catch {
        return
    }

    const scopes: AppearanceScope[] = [
        'admin',
        'display',
    ]

    for (const scope of scopes) {
        const key = appearanceStorageKeys[scope]

        if (
            event.key !== key &&
            event.key !== null
        ) {
            continue
        }

        useAppearanceStore.setState({
            [scope]: readAppearancePreference(scope),
        })
    }
}

let synchronizationStarted = false

export function initializeAppearanceSync(): void {
    if (synchronizationStarted) {
        return
    }

    window.addEventListener(
        'storage',
        synchronizeAppearance,
    )

    synchronizationStarted = true
}