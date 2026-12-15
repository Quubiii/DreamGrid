export const supportedLanguages = [
    'pl',
    'en',
] as const

export type SupportedLanguage =
    typeof supportedLanguages[number]

export type LanguageScope =
    'admin' | 'display'

export const defaultLanguage: SupportedLanguage = 'pl'

export const languageStorageKeys:
    Record<LanguageScope, string> = {
    admin: 'dreamgrid.language.admin',
    display: 'dreamgrid.language.display',
}

export function isSupportedLanguage(
    value: unknown,
): value is SupportedLanguage {
    return value === 'pl' || value === 'en'
}

export function readLanguagePreference(
    scope: LanguageScope,
): SupportedLanguage {
    try {
        const value = localStorage.getItem(
            languageStorageKeys[scope],
        )

        return isSupportedLanguage(value)
            ? value
            : defaultLanguage
    } catch {
        return defaultLanguage
    }
}

export function saveLanguagePreference(
    scope: LanguageScope,
    language: SupportedLanguage,
): void {
    try {
        localStorage.setItem(
            languageStorageKeys[scope],
            language,
        )
    } catch {
        // Language changes remain available even
        // when browser storage is unavailable.
    }
}