import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

import { RefreshCw } from 'lucide-react'

import { getHealth } from '../../api/healthApi'

import { BrandLogo } from '../../components/branding/BrandLogo'

import { LanguageSelector } from '../../components/localization/LanguageSelector'

import { Button } from '../../components/ui/Controls'

import { HudPanel } from '../../components/layout/HudPanel'

import { Alert, Spinner, StatusBadge } from '../../components/feedback/Feedback'

import { AppearanceSettings } from '../settings/AppearanceSettings'

export function DashboardPage() {
    const { t } = useTranslation(['common', 'system', 'navigation'])

    const health = useQuery({
        queryKey: ['health'],
        queryFn: ({ signal }) => getHealth(signal),
        refetchInterval: 10_000,
    })

    return (
        <main className="foundation-page">
            <h1>
                <BrandLogo />
            </h1>

            <p>
                {t('dashboard.title', {
                    ns: 'system',
                })}
            </p>

            <HudPanel
                title={t('backend.title', {
                    ns: 'system',
                })}
                accent="secondary"
            >
                {health.isPending ? (
                    <Spinner
                        label={t('backend.connecting', {
                            ns: 'system',
                        })}
                    />
                ) : health.isError ? (
                    <Alert
                        tone="danger"
                        title={t('backend.unavailable', {
                            ns: 'system',
                        })}
                    />
                ) : (
                    <>
                        <div>
                            <StatusBadge
                                tone={health.data.status === 'Online' ? 'success' : 'warning'}
                            >
                                {health.data.status === 'Online'
                                    ? t('status.online')
                                    : t('status.unknown')}
                            </StatusBadge>
                        </div>

                        <div>
                            {t('backend.version', {
                                ns: 'system',
                            })}
                            {': '}
                            {health.data.version}
                        </div>
                    </>
                )}

                <Button disabled={health.isFetching} onClick={() => void health.refetch()}>
                    <RefreshCw aria-hidden="true" />

                    {t('actions.refresh')}
                </Button>
            </HudPanel>

            <HudPanel
                title={t('preferences.title', {
                    ns: 'system',
                })}
                accent="primary"
            >
                <LanguageSelector scope="admin" />

                <LanguageSelector scope="display" />
            </HudPanel>

            <AppearanceSettings />

            <Link to="/display">
                {t('openDisplay', {
                    ns: 'navigation',
                })}
            </Link>
        </main>
    )
}
