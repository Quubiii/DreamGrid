import { createInstance } from 'i18next'
import type { i18n } from 'i18next'

import { initReactI18next } from 'react-i18next'

import {
    defaultNamespace,
    namespaces,
    resources,
} from './resources'

import {
    defaultLanguage,
    isSupportedLanguage,
    languageStorageKeys,
    readLanguagePreference,
    saveLanguagePreference,
    supportedLanguages,
} from './languagePreferences'

import type {
    LanguageScope,
    SupportedLanguage,
} from './languagePreferences'

export const languageInstances:
    Record<LanguageScope, i18n> = {
    admin: createInstance(),
    display: createInstance(),
}

async function initializeInstance(
    scope: LanguageScope,
): Promise<void> {
    const instance = languageInstances[scope]

    await instance
        .use(initReactI18next)
        .init({
            resources,

            lng: readLanguagePreference(scope),
            fallbackLng: 'en',

            supportedLngs: [...supportedLanguages],
            load: 'languageOnly',

            ns: [...namespaces],
            defaultNS: defaultNamespace,

            interpolation: {
                escapeValue: false,
            },

            returnNull: false,
            returnEmptyString: false,

            react: {
                useSuspense: false,
            },
        })

    instance.on('languageChanged', language => {
        if (isSupportedLanguage(language)) {
            saveLanguagePreference(scope, language)
        }
    })
}

export function getLanguage(
    scope: LanguageScope,
): SupportedLanguage {
    const language =
        languageInstances[scope].resolvedLanguage
        ?? languageInstances[scope].language

    return isSupportedLanguage(language)
        ? language
        : defaultLanguage
}

export async function changeLanguage(
    scope: LanguageScope,
    language: SupportedLanguage,
): Promise<void> {
    if (!isSupportedLanguage(language)) {
        return
    }

    if (getLanguage(scope) === language) {
        return
    }

    await languageInstances[scope]
        .changeLanguage(language)
}

function synchronizeStoredLanguages(
    event: StorageEvent,
): void {
    if (event.storageArea !== window.localStorage) {
        return
    }

    const scopes: LanguageScope[] = [
        'admin',
        'display',
    ]

    for (const scope of scopes) {
        const key = languageStorageKeys[scope]

        if (event.key !== key && event.key !== null) {
            continue
        }

        const language =
            readLanguagePreference(scope)

        void changeLanguage(scope, language)
    }
}

let initialization: Promise<void> | undefined

export function initializeLocalization(): Promise<void> {
    initialization ??= Promise.all([
        initializeInstance('admin'),
        initializeInstance('display'),
    ]).then(() => {
        window.addEventListener(
            'storage',
            synchronizeStoredLanguages,
        )
    })

    return initialization
}