export const supportedThemes = [
    'overdrive',
    'blackout',
    'cloud',
] as const

export type ThemeId =
    typeof supportedThemes[number]

export type AppearanceScope =
    'admin' | 'display'

export interface AppearancePreferences {
    theme: ThemeId
    neonIntensity: number
    animationsEnabled: boolean
}

export const defaultAppearance:
    Readonly<AppearancePreferences> = {
    theme: 'overdrive',
    neonIntensity: 100,
    animationsEnabled: true,
}

export const appearanceStorageKeys:
    Record<AppearanceScope, string> = {
    admin: 'dreamgrid.appearance.admin',
    display: 'dreamgrid.appearance.display',
}

export function isSupportedTheme(
    value: unknown,
): value is ThemeId {
    return (
        value === 'overdrive' ||
        value === 'blackout' ||
        value === 'cloud'
    )
}

export function normalizeAppearance(
    value: unknown,
): AppearancePreferences {
    if (
        typeof value !== 'object' ||
        value === null ||
        Array.isArray(value)
    ) {
        return { ...defaultAppearance }
    }

    const candidate =
        value as Record<string, unknown>

    const intensity = candidate.neonIntensity

    return {
        theme: isSupportedTheme(candidate.theme)
            ? candidate.theme
            : defaultAppearance.theme,

        neonIntensity:
            typeof intensity === 'number' &&
            Number.isFinite(intensity)
                ? Math.min(
                    100,
                    Math.max(0, Math.round(intensity)),
                )
                : defaultAppearance.neonIntensity,

        animationsEnabled:
            typeof candidate.animationsEnabled === 'boolean'
                ? candidate.animationsEnabled
                : defaultAppearance.animationsEnabled,
    }
}

export function readAppearancePreference(
    scope: AppearanceScope,
): AppearancePreferences {
    try {
        const value = localStorage.getItem(
            appearanceStorageKeys[scope],
        )

        if (value === null) {
            return { ...defaultAppearance }
        }

        return normalizeAppearance(
            JSON.parse(value),
        )
    } catch {
        return { ...defaultAppearance }
    }
}

export function saveAppearancePreference(
    scope: AppearanceScope,
    preferences: AppearancePreferences,
): void {
    try {
        localStorage.setItem(
            appearanceStorageKeys[scope],
            JSON.stringify(
                normalizeAppearance(preferences),
            ),
        )
    } catch {
        // Appearance changes remain available even
        // when browser storage is unavailable.
    }
}