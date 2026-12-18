import { useTranslation } from 'react-i18next'

import { RefreshCw } from 'lucide-react'

import { BrandLogo } from '../../../components/branding/BrandLogo'
import { ProgressBar, StatusBadge } from '../../../components/feedback/Feedback'
import { HudPanel } from '../../../components/layout/HudPanel'
import { Button } from '../../../components/ui/Controls'

import type { HealthResponse } from '../../../types/health'
import type { SystemScreenState } from '../types'

import styles from './SystemScreen.module.css'

interface SystemScreenProps {
    state: SystemScreenState

    health?: HealthResponse

    isFetching: boolean

    onRetry: () => void

    revealedServiceCount?: number
}

const screenContent = {
    initializing: {
        title: 'screens.initializing.title',
        description: 'screens.initializing.description',
        tone: 'info',
    },

    welcome: {
        title: 'screens.welcome.title',
        description: 'screens.welcome.description',
        tone: 'success',
    },

    'connection-lost': {
        title: 'screens.connectionLost.title',
        description: 'screens.connectionLost.description',
        tone: 'warning',
    },

    'system-error': {
        title: 'screens.systemError.title',
        description: 'screens.systemError.description',
        tone: 'danger',
    },
} as const

export function SystemScreen({
    state,
    health,
    isFetching,
    onRetry,
    revealedServiceCount = 3,
}: SystemScreenProps) {
    const { t } = useTranslation('system')

    const content = screenContent[state]

    const isWelcome = state === 'welcome'
    const isInitializing = state === 'initializing'
    const diagnosticsComplete = revealedServiceCount >= 3

    const isOperational =
        diagnosticsComplete &&
        health?.status === 'Online' &&
        health.checks.api &&
        health.checks.database &&
        health.checks.storage

    const isDegraded = diagnosticsComplete && health !== undefined && !isOperational

    const isFailure = state === 'connection-lost' || state === 'system-error'

    const services = [
        {
            id: 'api',
            code: 'API',
            label: t('screens.services.api'),
            ready: state === 'connection-lost' ? false : health?.checks.api,
        },
        {
            id: 'database',
            code: 'DB',
            label: t('screens.services.database'),
            ready: health?.checks.database,
        },
        {
            id: 'storage',
            code: 'FS',
            label: t('screens.services.storage'),
            ready: health?.checks.storage,
        },
    ]

    function renderServiceStatus(ready: boolean | undefined) {
        if (ready === true) {
            return <StatusBadge tone="success">{t('screens.status.online')}</StatusBadge>
        }

        if (ready === false) {
            return <StatusBadge tone="danger">{t('screens.status.offline')}</StatusBadge>
        }

        return (
            <StatusBadge tone={isInitializing ? 'info' : 'warning'}>
                {isInitializing ? t('screens.status.checking') : t('screens.status.unknown')}
            </StatusBadge>
        )
    }

    return (
        <main className={`display-foundation ${styles.screen}`} data-state={state}>
            <header className={styles.header}>
                <span>DG // SYSTEM INTERFACE</span>

                <span>{t('screens.designation')}</span>
            </header>

            <div className={styles.content}>
                <div className={styles.brand}>
                    <h1>
                        <BrandLogo size="large" animate={false} ignition />
                    </h1>
                </div>

                <div className={styles.details}>
                    <div
                        className={styles.heading}
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        {!isWelcome && <h2 className={styles.title}>{t(content.title)}</h2>}

                        <p
                            className={styles.description}
                            data-operational={isInitializing && isOperational}
                            data-degraded={isInitializing && isDegraded}
                        >
                            {isInitializing && isOperational
                                ? t('screens.operational')
                                : isInitializing && isDegraded
                                  ? t('screens.systemError.description')
                                  : t(content.description)}
                        </p>
                    </div>

                    {isInitializing ? (
                        <section
                            className={styles.initializationTerminal}
                            aria-label={t('screens.diagnostics')}
                        >
                            <ul className={styles.initializationServices}>
                                {services.map((service, index) => {
                                    const ready =
                                        index < revealedServiceCount ? service.ready : undefined

                                    return (
                                        <li
                                            key={service.id}
                                            className={styles.initializationService}
                                        >
                                            <span
                                                className={styles.serviceIndex}
                                                aria-hidden="true"
                                            >
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <span className={styles.serviceCode}>
                                                {service.code}
                                            </span>

                                            <span className={styles.serviceLabel}>
                                                {service.label}
                                            </span>

                                            <div className={styles.initializationResult}>
                                                {ready === undefined ? (
                                                    <ProgressBar
                                                        label={`${service.label}: ${t('screens.status.checking')}`}
                                                        showLabel={false}
                                                        showValue={false}
                                                    />
                                                ) : (
                                                    <span
                                                        className={styles.initializationStatus}
                                                        data-ready={ready}
                                                        role="status"
                                                    >
                                                        [{' '}
                                                        {t(
                                                            ready
                                                                ? 'screens.status.online'
                                                                : 'screens.status.offline',
                                                        )}{' '}
                                                        ]
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        </section>
                    ) : (
                        !isWelcome && (
                            <HudPanel
                                title={t('screens.diagnostics')}
                                accent={state === 'system-error' ? 'primary' : 'secondary'}
                                animateIn={false}
                                className={styles.diagnostics}
                            >
                                <ul className={styles.serviceList}>
                                    {services.map(service => (
                                        <li key={service.id} className={styles.serviceRow}>
                                            <span>{service.label}</span>

                                            {renderServiceStatus(service.ready)}
                                        </li>
                                    ))}
                                </ul>

                                {isFailure && (
                                    <div className={styles.recovery}>
                                        <Button
                                            variant="secondary"
                                            disabled={isFetching}
                                            onClick={onRetry}
                                        >
                                            <RefreshCw size={18} aria-hidden="true" />

                                            {isFetching
                                                ? t('screens.retrying')
                                                : t('screens.retry')}
                                        </Button>

                                        <p className={styles.recoveryMessage}>
                                            {t('screens.automaticRecovery')}
                                        </p>
                                    </div>
                                )}
                            </HudPanel>
                        )
                    )}
                </div>
            </div>

            <footer className={styles.footer}>
                <span>DREAM//GRID</span>

                <StatusBadge
                    tone={
                        isInitializing && isOperational
                            ? 'success'
                            : isInitializing && isDegraded
                              ? 'danger'
                              : content.tone
                    }
                >
                    {isWelcome || (isInitializing && isOperational)
                        ? t('screens.operational')
                        : isInitializing && isDegraded
                          ? t('screens.status.degraded')
                          : isInitializing
                            ? t('screens.status.checking')
                            : state === 'connection-lost'
                              ? t('screens.status.offline')
                              : t('screens.status.degraded')}
                </StatusBadge>

                {health && (
                    <span aria-label={`${t('screens.version')}: ${health.version}`}>
                        v{health.version}
                    </span>
                )}
            </footer>
        </main>
    )
}
