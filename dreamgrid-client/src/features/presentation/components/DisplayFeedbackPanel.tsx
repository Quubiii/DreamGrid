import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { getDisplays } from '../../../api/presentationApi'

import { HudPanel } from '../../../components/layout/HudPanel'

import { Alert, ProgressBar, StatusBadge } from '../../../components/feedback/Feedback'

import type { DisplayFeedback } from '../../../types/presentation'

import styles from './DisplayFeedbackPanel.module.css'

interface DisplayFeedbackPanelProps {
    revision: number | null
}

function resolveStatus(
    display: DisplayFeedback,
    revision: number | null,
): 'ready' | 'loading' | 'error' | 'calibration' {
    if (revision === null || display.revision !== revision) {
        return 'loading'
    }

    if (display.status === 'Calibration') {
        return 'calibration'
    }

    if (display.status === 'Error') {
        return 'error'
    }

    if (display.status === 'Ready' && display.renderedRevision === revision) {
        return 'ready'
    }

    return 'loading'
}

export function DisplayFeedbackPanel({ revision }: DisplayFeedbackPanelProps) {
    const { t } = useTranslation('live')

    const displaysQuery = useQuery({
        queryKey: ['presentation', 'displays'],
        queryFn: ({ signal }) => getDisplays(signal),
        refetchInterval: 2_000,
        retry: false,
        staleTime: 0,
    })

    const displays = displaysQuery.data ?? []

    return (
        <HudPanel
            title={t('displayFeedback.title')}
            subtitle={t('displayFeedback.description')}
            accent="neutral"
            animateIn={false}
            actions={
                displaysQuery.isSuccess ? (
                    <StatusBadge tone={displays.length > 0 ? 'success' : 'warning'}>
                        {t('displayFeedback.online', {
                            count: displays.length,
                        })}
                    </StatusBadge>
                ) : undefined
            }
        >
            {displaysQuery.isPending && (
                <ProgressBar label={t('displayFeedback.waiting')} showValue={false} />
            )}

            {displaysQuery.isError && <Alert tone="warning" title={t('displayFeedback.failed')} />}

            {displaysQuery.isSuccess && displays.length === 0 && (
                <Alert tone="warning" title={t('displayFeedback.none')} />
            )}

            {displaysQuery.isSuccess &&
                displays.map(display => {
                    const status = resolveStatus(display, revision)

                    const tone =
                        status === 'ready' ? 'success' : status === 'error' ? 'danger' : 'warning'

                    return (
                        <div key={display.displayId} className={styles.device}>
                            <div className={styles.deviceHeader}>
                                <strong>
                                    {t('displayFeedback.device', {
                                        id: display.displayId.slice(0, 8).toUpperCase(),
                                    })}
                                </strong>

                                <StatusBadge tone={tone}>
                                    {t(`displayFeedback.${status}`)}
                                </StatusBadge>
                            </div>

                            <dl className={styles.details}>
                                <div>
                                    <dt>{t('displayFeedback.target')}</dt>

                                    <dd>{display.revision}</dd>
                                </div>

                                <div>
                                    <dt>{t('displayFeedback.rendered')}</dt>

                                    <dd>
                                        {display.renderedRevision ??
                                            t('displayFeedback.noRendered')}
                                    </dd>
                                </div>
                            </dl>

                            {status === 'error' && (
                                <Alert tone="danger" title={t('displayFeedback.error')} announce>
                                    {t('displayFeedback.errorHint')}
                                </Alert>
                            )}
                        </div>
                    )
                })}
        </HudPanel>
    )
}
