import { useState } from 'react'

import type { FormEvent } from 'react'

import { useTranslation } from 'react-i18next'

import { Eye, EyeOff, LockKeyhole } from 'lucide-react'

import { login } from '../../api/authApi'
import { ApiError } from '../../api/httpClient'

import { Button, IconButton, Input } from '../../components/ui/Controls'
import { Alert } from '../../components/feedback/Feedback'
import { LanguageSelector } from '../../components/localization/LanguageSelector'

import { AccessTerminal } from './AccessTerminal'

import styles from './AccessTerminal.module.css'

export function LoginPage() {
    const { t } = useTranslation('auth')

    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const [showPassword, setShowPassword] = useState(false)
    const [busy, setBusy] = useState(false)

    const [error, setError] = useState<'invalidCredentials' | 'rateLimited' | 'unavailable' | null>(
        null,
    )

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (busy || !username.trim() || !password.trim()) {
            return
        }

        setBusy(true)
        setError(null)

        try {
            await login({
                username: username.trim().toUpperCase(),
                password: password.trim().toUpperCase(),
            })

            setPassword('')

            // Reload the current route with a fresh query cache.
            window.location.reload()
        } catch (exception) {
            if (exception instanceof ApiError && exception.status === 401) {
                setError('invalidCredentials')
            } else if (exception instanceof ApiError && exception.status === 429) {
                setError('rateLimited')
            } else {
                setError('unavailable')
            }

            setBusy(false)
        }
    }

    return (
        <AccessTerminal title={t('title')}>
            <p className={styles.description}>{t('description')}</p>

            {error && <Alert tone="danger" title={t(error)} announce />}

            <form className={styles.form} onSubmit={handleSubmit} aria-busy={busy}>
                <div className={styles.field}>
                    <label htmlFor="access-username">{t('username')}</label>

                    <Input
                        id="access-username"
                        name="username"
                        autoComplete="username"
                        autoCapitalize="characters"
                        spellCheck={false}
                        placeholder="GM-XXXXXX"
                        maxLength={64}
                        required
                        disabled={busy}
                        value={username}
                        onChange={event => {
                            setUsername(event.target.value)
                        }}
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="access-password">{t('password')}</label>

                    <div className={styles.passwordRow}>
                        <Input
                            id="access-password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            autoCapitalize="characters"
                            spellCheck={false}
                            maxLength={128}
                            required
                            disabled={busy}
                            value={password}
                            onChange={event => {
                                setPassword(event.target.value)
                            }}
                        />

                        <IconButton
                            label={showPassword ? t('hidePassword') : t('showPassword')}
                            disabled={busy}
                            aria-pressed={showPassword}
                            onClick={() => {
                                setShowPassword(value => !value)
                            }}
                        >
                            {showPassword ? (
                                <EyeOff size={18} aria-hidden="true" />
                            ) : (
                                <Eye size={18} aria-hidden="true" />
                            )}
                        </IconButton>
                    </div>
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className={styles.submit}
                    disabled={busy || !username.trim() || !password.trim()}
                >
                    <LockKeyhole size={20} aria-hidden="true" />

                    {busy ? t('loggingIn') : t('login')}
                </Button>
            </form>

            <LanguageSelector scope="admin" />

            <p className={styles.description}>{t('recoveryHint')}</p>
        </AccessTerminal>
    )
}
