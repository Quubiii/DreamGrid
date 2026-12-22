import { Link, useOutletContext } from 'react-router'
import { useTranslation } from 'react-i18next'

import { ExternalLink, Monitor, RefreshCw, Settings, Radio, Swords, ArrowRight } from 'lucide-react'
import { resolveSystemScreen } from '../system/resolveSystemScreen'

import { HudPanel } from '../../components/layout/HudPanel'
import { StatusBadge } from '../../components/feedback/Feedback'
import { Button } from '../../components/ui/Controls'

import type { AdminOutletContext } from '../../admin/layout/AdminShell'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
    const { t } = useTranslation('system')

    const { t: navigation } = useTranslation('navigation')
    const { t: common } = useTranslation('common')

    const { health } = useOutletContext<AdminOutletContext>()

    const data = health.isSuccess ? health.data : undefined
    const isConnectionLost = resolveSystemScreen(health) === 'connection-lost'

    const services = [
        {
            id: 'api',
            label: t('screens.services.api'),
            ready: isConnectionLost ? false : data?.checks.api,
        },
        {
            id: 'database',
            label: t('screens.services.database'),
            ready: data?.checks.database,
        },
        {
            id: 'storage',
            label: t('screens.services.storage'),
            ready: data?.checks.storage,
        },
    ]

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{navigation('modules.dashboard')}</h1>

                <p className={layout.pageDescription}>{navigation('dashboard.description')}</p>
            </header>

            <HudPanel
                title={t('screens.diagnostics')}
                accent="secondary"
                animateIn={false}
                actions={
                    <Button
                        variant="secondary"
                        size="sm"
                        disabled={health.isFetching}
                        onClick={() => void health.refetch()}
                    >
                        <RefreshCw size={16} aria-hidden="true" />

                        {common('actions.refresh')}
                    </Button>
                }
            >
                {health.isError && (
                    <p className={styles.healthError} role="status">
                        {t('backend.unavailable')}
                    </p>
                )}

                <ul className={styles.serviceList}>
                    {services.map(service => (
                        <li key={service.id} className={styles.serviceRow}>
                            <span>{service.label}</span>

                            <StatusBadge
                                tone={
                                    service.ready === true
                                        ? 'success'
                                        : service.ready === false
                                          ? 'danger'
                                          : health.isPending
                                            ? 'info'
                                            : 'warning'
                                }
                            >
                                {service.ready === true
                                    ? t('screens.status.online')
                                    : service.ready === false
                                      ? t('screens.status.offline')
                                      : health.isPending
                                        ? t('screens.status.checking')
                                        : t('screens.status.unknown')}
                            </StatusBadge>
                        </li>
                    ))}
                </ul>

                <div className={styles.versionRow}>
                    <span>{t('backend.version')}</span>

                    <span>{data?.version ?? '-'}</span>
                </div>
            </HudPanel>

            <div className={styles.quickActions}>
                <HudPanel title={navigation('modules.live')} accent="primary" animateIn={false}>
                    <Radio className={styles.moduleIcon} size={32} aria-hidden="true" />

                    <p className={styles.description}>
                        {navigation('dashboard.commandDescription')}
                    </p>

                    <Link to="/admin/live" className={styles.actionLink}>
                        {navigation('dashboard.openCommand')}

                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </HudPanel>

                <HudPanel
                    title={navigation('modules.sessions')}
                    accent="secondary"
                    animateIn={false}
                >
                    <Swords className={styles.moduleIcon} size={32} aria-hidden="true" />

                    <p className={styles.description}>
                        {navigation('dashboard.sessionsDescription')}
                    </p>

                    <Link to="/admin/sessions" className={styles.actionLink}>
                        {navigation('dashboard.openSessions')}

                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </HudPanel>
                <HudPanel title={t('display.title')} accent="primary" animateIn={false}>
                    <Monitor className={styles.moduleIcon} size={32} aria-hidden="true" />

                    <p className={styles.description}>
                        {navigation('dashboard.displayDescription')}
                    </p>

                    <Link
                        to="/display"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.actionLink}
                    >
                        {navigation('openDisplay')}

                        <ExternalLink size={16} aria-hidden="true" />
                    </Link>
                </HudPanel>

                <HudPanel
                    title={navigation('modules.settings')}
                    accent="secondary"
                    animateIn={false}
                >
                    <Settings className={styles.moduleIcon} size={32} aria-hidden="true" />

                    <p className={styles.description}>
                        {navigation('dashboard.settingsDescription')}
                    </p>

                    <Link to="/admin/settings" className={styles.actionLink}>
                        {navigation('dashboard.openSettings')}
                    </Link>
                </HudPanel>
            </div>
        </section>
    )
}
