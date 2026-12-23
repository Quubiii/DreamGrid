import { useState } from 'react'

import { useTranslation } from 'react-i18next'
import { LogOut } from 'lucide-react'

import { logout } from '../../api/authApi'
import { ApiError } from '../../api/httpClient'

import { Button } from '../../components/ui/Controls'

import styles from './AccessTerminal.module.css'

export function LogoutButton() {
    const { t } = useTranslation('auth')

    const [busy, setBusy] = useState(false)
    const [failed, setFailed] = useState(false)

    async function handleLogout() {
        if (busy || !window.confirm(t('logoutConfirm'))) {
            return
        }

        setBusy(true)
        setFailed(false)

        try {
            await logout()

            window.location.reload()
        } catch (error) {
            if (error instanceof ApiError && error.status === 401) {
                window.location.reload()

                return
            }

            setFailed(true)
            setBusy(false)
        }
    }

    return (
        <div className={styles.logout}>
            <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => void handleLogout()}
            >
                <LogOut size={18} aria-hidden="true" />

                {busy ? t('loggingOut') : t('logout')}
            </Button>

            {failed && (
                <span className={styles.logoutError} role="alert">
                    {t('logoutFailed')}
                </span>
            )}
        </div>
    )
}
