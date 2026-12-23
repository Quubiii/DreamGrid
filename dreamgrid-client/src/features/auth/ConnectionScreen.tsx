import { useTranslation } from 'react-i18next'

import { StatusBadge } from '../../components/feedback/Feedback'

import { AccessTerminal } from './AccessTerminal'

import styles from './AccessTerminal.module.css'

interface ConnectionScreenProps {
    username: string
    password: string
}

export function ConnectionScreen({ username, password }: ConnectionScreenProps) {
    const { t } = useTranslation('auth')

    return (
        <AccessTerminal title={t('connectionTitle')} display>
            <p className={styles.description}>{t('connectionDescription')}</p>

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
