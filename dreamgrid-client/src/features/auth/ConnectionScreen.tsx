import { useTranslation } from 'react-i18next'

import { Globe, Wifi } from 'lucide-react'

import { Alert, StatusBadge } from '../../components/feedback/Feedback'

import { AccessTerminal } from './AccessTerminal'

import styles from './AccessTerminal.module.css'

interface ConnectionScreenProps {
    username: string
    password: string
    networkName: string | null
    adminUrl: string | null
}

export function ConnectionScreen({
    username,
    password,
    networkName,
    adminUrl,
}: ConnectionScreenProps) {
    const { t } = useTranslation('auth')

    return (
        <AccessTerminal title={t('connectionTitle')} display>
            {networkName && adminUrl ? (
                <div className={styles.networkInfo}>
                    <div className={styles.networkRow}>
                        <Wifi size={28} aria-hidden="true" />

                        <div>
                            <span className={styles.networkLabel}>
                                01 // {t('connectToNetwork')}
                            </span>

                            <strong className={styles.networkValue}>{networkName}</strong>
                        </div>
                    </div>

                    <div className={styles.networkRow}>
                        <Globe size={28} aria-hidden="true" />

                        <div>
                            <span className={styles.networkLabel}>02 // {t('openAdminPanel')}</span>

                            <strong className={styles.networkValue}>{adminUrl}</strong>
                        </div>
                    </div>
                </div>
            ) : (
                <Alert tone="warning" title={t('networkNotConfigured')} />
            )}

            <p className={styles.networkLabel}>03 // {t('enterCredentials')}</p>

            <dl className={styles.credentials}>
                <div className={styles.credential}>
                    <dt>{t('username')}</dt>
                    <dd>{username}</dd>
                </div>

                <div className={styles.credential}>
                    <dt>{t('password')}</dt>
                    <dd>{password}</dd>
                </div>
            </dl>

            <div className={styles.status}>
                <StatusBadge tone="info">{t('awaiting')}</StatusBadge>
            </div>
        </AccessTerminal>
    )
}
