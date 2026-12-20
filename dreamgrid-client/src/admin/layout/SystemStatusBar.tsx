import { useTranslation } from 'react-i18next'

import { StatusBadge } from '../../components/feedback/Feedback'

import type { useSystemHealth } from '../../features/system/hooks/useSystemHealth'

import styles from './AdminShell.module.css'
import { resolveSystemScreen } from '../../features/system/resolveSystemScreen'

interface SystemStatusBarProps {
    health: ReturnType<typeof useSystemHealth>
}

export function SystemStatusBar({ health }: SystemStatusBarProps) {
    const { t } = useTranslation('system')

    const data = health.isSuccess ? health.data : undefined
    const isConnectionLost = resolveSystemScreen(health) === 'connection-lost'

    const isOperational =
        data?.status === 'Online' && data.checks.api && data.checks.database && data.checks.storage

    const services = [
        {
            code: 'API',
            label: t('screens.services.api'),
            ready: isConnectionLost ? false : data?.checks.api,
        },
        {
            code: 'DB',
            label: t('screens.services.database'),
            ready: data?.checks.database,
        },
        {
            code: 'FS',
            label: t('screens.services.storage'),
            ready: data?.checks.storage,
        },
    ]

    return (
        <footer className={styles.statusBar}>
            <div className={styles.overallStatus} role="status">
                <StatusBadge
                    tone={
                        health.isPending
                            ? 'info'
                            : health.isError
                              ? 'warning'
                              : isOperational
                                ? 'success'
                                : 'danger'
                    }
                >
                    {health.isPending
                        ? t('screens.status.checking')
                        : health.isError
                          ? t('backend.unavailable')
                          : isOperational
                            ? t('screens.operational')
                            : t('screens.status.degraded')}
                </StatusBadge>
            </div>

            <div className={styles.statusServices}>
                {services.map(service => {
                    const status =
                        service.ready === true
                            ? t('screens.status.online')
                            : service.ready === false
                              ? t('screens.status.offline')
                              : t('screens.status.unknown')

                    return (
                        <span
                            key={service.code}
                            className={styles.statusService}
                            title={`${service.label}: ${status}`}
                        >
                            <StatusBadge
                                tone={
                                    service.ready === true
                                        ? 'success'
                                        : service.ready === false
                                          ? 'danger'
                                          : 'warning'
                                }
                            >
                                <span aria-hidden="true">{service.code}</span>

                                <span className="sr-only">
                                    {service.label}: {status}
                                </span>
                            </StatusBadge>
                        </span>
                    )
                })}
            </div>

            <span className={styles.version}>{data ? `v${data.version}` : '-'}</span>
        </footer>
    )
}
