import { useEffect, useState } from 'react'

import type { ReactNode } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { getLocalAccessState, recoverAccess } from '../../api/authApi'

import { Button } from '../../components/ui/Controls'
import { Alert, Spinner } from '../../components/feedback/Feedback'

import { AccessTerminal } from './AccessTerminal'
import { ConnectionScreen } from './ConnectionScreen'

import styles from './AccessTerminal.module.css'

interface DisplayAccessGateProps {
    children: ReactNode
}

export function DisplayAccessGate({ children }: DisplayAccessGateProps) {
    const { t } = useTranslation('auth')

    const [recoveryOpen, setRecoveryOpen] = useState(false)

    const access = useQuery({
        queryKey: ['auth', 'local-display'],

        queryFn: ({ signal }) =>
            getLocalAccessState(AbortSignal.any([signal, AbortSignal.timeout(3000)])),

        staleTime: 0,
        gcTime: 0,

        retry: false,

        refetchInterval: 1000,
        refetchIntervalInBackground: true,

        refetchOnMount: 'always',
        refetchOnWindowFocus: 'always',
        refetchOnReconnect: true,

        networkMode: 'always',
    })

    const recovery = useMutation({
        mutationFn: recoverAccess,

        onSuccess: async () => {
            await access.refetch()

            setRecoveryOpen(false)
        },
    })

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (
                event.ctrlKey &&
                event.altKey &&
                event.shiftKey &&
                event.code === 'KeyR' &&
                !event.repeat
            ) {
                event.preventDefault()

                setRecoveryOpen(true)
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [])

    if (recoveryOpen) {
        return (
            <AccessTerminal title={t('recoveryTitle')} display>
                <p className={styles.description}>{t('recoveryDescription')}</p>

                {recovery.isError && <Alert tone="danger" title={t('recoveryFailed')} announce />}

                <div className={styles.actions}>
                    <Button
                        variant="danger"
                        disabled={recovery.isPending}
                        onClick={() => recovery.mutate()}
                    >
                        {recovery.isPending ? t('recovering') : t('recover')}
                    </Button>

                    <Button
                        variant="secondary"
                        disabled={recovery.isPending}
                        onClick={() => {
                            recovery.reset()
                            setRecoveryOpen(false)
                        }}
                    >
                        {t('cancel')}
                    </Button>
                </div>
            </AccessTerminal>
        )
    }

    if (access.isError) {
        return (
            <AccessTerminal title={t('connectionTitle')} display>
                <Alert tone="warning" title={t('unavailable')} announce />

                <Button
                    variant="secondary"
                    disabled={access.isFetching}
                    onClick={() => void access.refetch()}
                >
                    {t('retry')}
                </Button>
            </AccessTerminal>
        )
    }

    if (!access.isFetchedAfterMount || !access.data) {
        return (
            <AccessTerminal title={t('connectionTitle')} display>
                <Spinner label={t('checking')} />
            </AccessTerminal>
        )
    }

    if (access.data.authenticated) {
        return <>{children}</>
    }

    if (access.data.username && access.data.password) {
        return (
            <ConnectionScreen
                username={access.data.username}
                password={access.data.password}
                networkName={access.data.networkName}
                adminUrl={access.data.adminUrl}
            />
        )
    }

    return (
        <AccessTerminal title={t('connectionTitle')} display>
            <Spinner label={t('checking')} />
        </AccessTerminal>
    )
}
