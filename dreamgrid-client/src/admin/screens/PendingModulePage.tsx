import { useTranslation } from 'react-i18next'

import { Construction } from 'lucide-react'

import { HudPanel } from '../../components/layout/HudPanel'

import layout from '../layout/AdminShell.module.css'

type PendingModule = 'assets' | 'scenes' | 'sessions' | 'live' | 'storage'

interface PendingModulePageProps {
    module: PendingModule
}

export function PendingModulePage({ module }: PendingModulePageProps) {
    const { t } = useTranslation('navigation')

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DREAM//GRID</span>

                <h1 className={layout.pageTitle}>{t(`modules.${module}`)}</h1>
            </header>

            <HudPanel title={t('pending.title')} accent="neutral" animateIn={false}>
                <Construction size={32} aria-hidden="true" />

                <p className={layout.pageDescription}>{t('pending.description')}</p>
            </HudPanel>
        </section>
    )
}
