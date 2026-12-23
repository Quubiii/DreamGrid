import { useTranslation } from 'react-i18next'

import { HudPanel } from '../../components/layout/HudPanel'

import { LanguageSelector } from '../../components/localization/LanguageSelector'

import { AppearanceSettings } from './AppearanceSettings'

import layout from '../../admin/layout/AdminShell.module.css'

import { Alert } from '../../components/feedback/Feedback'

export function SettingsPage() {
    const { t } = useTranslation('system')
    const { t: auth } = useTranslation('auth')

    const { t: navigation } = useTranslation('navigation')

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('configuration')}</span>

                <h1 className={layout.pageTitle}>{navigation('modules.settings')}</h1>

                <p className={layout.pageDescription}>{navigation('settings.description')}</p>
            </header>

            <Alert tone="info" title={auth('displayPreferencesHint')} />

            <div className={layout.settingsGrid}>
                <HudPanel title={t('preferences.title')} accent="primary" animateIn={false}>
                    <LanguageSelector scope="admin" />

                    <LanguageSelector scope="display" />
                </HudPanel>

                <AppearanceSettings />
            </div>
        </section>
    )
}
