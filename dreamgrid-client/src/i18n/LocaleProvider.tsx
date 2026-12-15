import { useEffect } from 'react'
import type { ReactNode } from 'react'

import {
    I18nextProvider,
    useTranslation,
} from 'react-i18next'

import { languageInstances } from './index'

import {
    defaultLanguage,
    isSupportedLanguage,
} from './languagePreferences'

import type {
    LanguageScope,
} from './languagePreferences'

interface LocaleProviderProps {
    scope: LanguageScope
    children: ReactNode
}

function DocumentLanguage() {
    const { i18n } = useTranslation()

    const language =
        i18n.resolvedLanguage ?? i18n.language

    useEffect(() => {
        document.documentElement.lang =
            isSupportedLanguage(language)
                ? language
                : defaultLanguage
    }, [language])

    return null
}

export function LocaleProvider({
                                   scope,
                                   children,
                               }: LocaleProviderProps) {
    return (
        <I18nextProvider
            i18n={languageInstances[scope]}
        >
            <DocumentLanguage />

            {children}
        </I18nextProvider>
    )
}