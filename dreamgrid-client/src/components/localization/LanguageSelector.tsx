import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import {
    changeLanguage,
    getLanguage,
    languageInstances,
} from '../../i18n'

import {
    isSupportedLanguage,
} from '../../i18n/languagePreferences'

import type {
    LanguageScope,
} from '../../i18n/languagePreferences'

import styles from './LanguageSelector.module.css'

interface LanguageSelectorProps {
    scope: LanguageScope
}

export function LanguageSelector({
                                     scope,
                                 }: LanguageSelectorProps) {
    const id = useId()

    const { t } = useTranslation('common')

    const { i18n } = useTranslation('common', {
        i18n: languageInstances[scope],
    })

    const currentLanguage =
        i18n.resolvedLanguage ?? getLanguage(scope)

    return (
        <div className={styles.field}>
            <label htmlFor={id}>
                {scope === 'admin'
                    ? t('language.admin')
                    : t('language.display')}
            </label>

            <select
                id={id}
                className={styles.select}
                value={currentLanguage}
                onChange={event => {
                    const value =
                        event.currentTarget.value

                    if (isSupportedLanguage(value)) {
                        void changeLanguage(
                            scope,
                            value,
                        )
                    }
                }}
            >
                <option value="pl" lang="pl">
                    {t('language.polish')}
                </option>

                <option value="en" lang="en">
                    {t('language.english')}
                </option>
            </select>
        </div>
    )
}