import { useTranslation } from 'react-i18next'

import { HudPanel } from '../../components/layout/HudPanel'
import { LanguageSelector } from '../../components/localization/LanguageSelector'

import { AppearanceSettings } from './AppearanceSettings'
import { DeviceDisplaySettings } from './DeviceDisplaySettings'

import layout from '../../admin/layout/AdminShell.module.css'

export function SettingsPage() {
    const { t } = useTranslation('system')
    const { t: navigation } = useTranslation('navigation')

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('configuration')}</span>

                <h1 className={layout.pageTitle}>{navigation('modules.settings')}</h1>

                <p className={layout.pageDescription}>{navigation('settings.description')}</p>
            </header>

            <div className={layout.settingsGrid}>
                <div className={layout.settingsColumn}>
                    <HudPanel title={t('preferences.title')} accent="primary" animateIn={false}>
                        <LanguageSelector scope="admin" />
                    </HudPanel>

                    <AppearanceSettings />
                </div>

                <DeviceDisplaySettings />
            </div>
        </section>
    )
}
