import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

import { getHealth } from '../../api/healthApi'

import { BrandLogo } from
        '../../components/branding/BrandLogo'

import { LanguageSelector } from
        '../../components/localization/LanguageSelector'

import { AppearanceSettings } from
        '../settings/AppearanceSettings'

export function DashboardPage() {
    const { t } = useTranslation([
        'common',
        'system',
        'navigation',
    ])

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

            <section>
                <h2>
                    {t('backend.title', {
                        ns: 'system',
                    })}
                </h2>

                {health.isPending ? (
                    <p>
                        {t('backend.connecting', {
                            ns: 'system',
                        })}
                    </p>
                ) : health.isError ? (
                    <p>
                        {t('backend.unavailable', {
                            ns: 'system',
                        })}
                    </p>
                ) : (
                    <>
                        <p>
                            {t('backend.status', {
                                ns: 'system',
                            })}
                            {': '}
                            {health.data.status === 'Online'
                                ? t('status.online')
                                : t('status.unknown')}
                        </p>

                        <p>
                            {t('backend.version', {
                                ns: 'system',
                            })}
                            {': '}
                            {health.data.version}
                        </p>
                    </>
                )}

                <button
                    type="button"
                    disabled={health.isFetching}
                    onClick={() => void health.refetch()}
                >
                    {t('actions.refresh')}
                </button>
            </section>

            <section>
                <h2>
                    {t('preferences.title', {
                        ns: 'system',
                    })}
                </h2>

                <LanguageSelector scope="admin" />

                <LanguageSelector scope="display" />
            </section>

            <AppearanceSettings />

            <Link to="/display">
                {t('openDisplay', {
                    ns: 'navigation',
                })}
            </Link>
        </main>
    )
}