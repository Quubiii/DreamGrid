import { useEffect } from 'react'

import type { ReactNode } from 'react'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { getAuthStatus } from '../../api/authApi'

import type { AuthStatus } from '../../api/authApi'

import { Button } from '../../components/ui/Controls'
import { Alert, Spinner } from '../../components/feedback/Feedback'

import { AccessTerminal } from './AccessTerminal'
import { LoginPage } from './LoginPage'

const authQueryKey = ['auth', 'status'] as const

interface AuthGuardProps {
    children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
    const { t } = useTranslation('auth')

    const queryClient = useQueryClient()

    const status = useQuery({
        queryKey: authQueryKey,

        queryFn: ({ signal }) =>
            getAuthStatus(AbortSignal.any([signal, AbortSignal.timeout(3000)])),

        staleTime: 0,
        gcTime: 0,

        retry: false,

        refetchInterval: 3000,
        refetchIntervalInBackground: true,

        refetchOnMount: 'always',
        refetchOnWindowFocus: 'always',
        refetchOnReconnect: true,

        networkMode: 'always',
    })

    useEffect(() => {
        function handleUnauthorized() {
            void queryClient
                .cancelQueries({
                    queryKey: authQueryKey,
                })
                .then(() => {
                    queryClient.setQueryData<AuthStatus>(authQueryKey, {
                        authenticated: false,
                    })
                })
        }

        window.addEventListener('dreamgrid:unauthorized', handleUnauthorized)

        return () => {
            window.removeEventListener('dreamgrid:unauthorized', handleUnauthorized)
        }
    }, [queryClient])

    if (status.data?.authenticated === true) {
        return <>{children}</>
    }

    if (status.isError) {
        return (
            <AccessTerminal title={t('title')}>
                <Alert tone="warning" title={t('unavailable')} announce />

                <Button
                    variant="secondary"
                    disabled={status.isFetching}
                    onClick={() => void status.refetch()}
                >
                    {t('retry')}
                </Button>
            </AccessTerminal>
        )
    }

    if (status.data?.authenticated === false) {
        return <LoginPage />
    }

    return (
        <AccessTerminal title={t('title')}>
            <Spinner label={t('checking')} />
        </AccessTerminal>
    )
}
