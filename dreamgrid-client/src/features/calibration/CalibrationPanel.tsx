import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { Ruler, X } from 'lucide-react'

import { changeCalibration } from '../../api/calibrationApi'

import type { CalibrationState, CalibrationCommand } from '../../api/calibrationApi'

import { Button } from '../../components/ui/Controls'

import { HudPanel } from '../../components/layout/HudPanel'

import { Alert, StatusBadge } from '../../components/feedback/Feedback'

import styles from './Calibration.module.css'

interface CalibrationPanelProps {
    state: CalibrationState | undefined
    disabled: boolean
    failed: boolean
}

export function CalibrationPanel({ state, disabled, failed }: CalibrationPanelProps) {
    const { t } = useTranslation('live')

    const queryClient = useQueryClient()

    const mutation = useMutation({
        mutationKey: ['calibration', 'command'],

        mutationFn: changeCalibration,

        retry: false,

        onMutate: async () => {
            await queryClient.cancelQueries({
                queryKey: ['calibration'],
            })
        },

        onSuccess: async result => {
            await queryClient.cancelQueries({
                queryKey: ['calibration'],
            })

            queryClient.setQueryData(['calibration'], result)
        },
    })

    const busy = disabled || mutation.isPending

    const error = failed || mutation.isError

    if (!state?.active) {
        return (
            <div className={styles.panel}>
                <div>
                    <Button
                        variant="secondary"
                        disabled={busy || !state || failed}
                        onClick={() => {
                            mutation.mutate('start')
                        }}
                    >
                        <Ruler size={18} aria-hidden="true" />

                        {t('calibration.start')}
                    </Button>
                </div>

                {error && <Alert tone="danger" title={t('calibration.failed')} announce />}
            </div>
        )
    }

    const adjustments = [-10, -1, 1, 10] as const satisfies readonly CalibrationCommand[]

    return (
        <HudPanel
            title={t('calibration.title')}
            accent="secondary"
            animateIn={false}
            actions={<StatusBadge tone="warning">{t('calibration.active')}</StatusBadge>}
        >
            <p className={styles.hint}>{t('calibration.instructions')}</p>

            <div className={styles.diameter}>
                <span>{t('calibration.diameter')}</span>

                <output className={styles.diameterValue} aria-live="polite">
                    {state.diameter}
                </output>
            </div>

            <div className={styles.adjustments}>
                {adjustments.map(delta => (
                    <Button
                        key={delta}
                        variant="secondary"
                        disabled={
                            busy ||
                            (delta < 0 && state.diameter <= 10) ||
                            (delta > 0 && state.diameter >= 400)
                        }
                        onClick={() => {
                            mutation.mutate(delta)
                        }}
                    >
                        {delta > 0 ? '+' : ''}
                        {delta}
                    </Button>
                ))}
            </div>

            {error && <Alert tone="danger" title={t('calibration.failed')} announce />}

            <Button
                variant="secondary"
                disabled={busy}
                onClick={() => {
                    mutation.mutate('stop')
                }}
            >
                <X size={18} aria-hidden="true" />

                {t('calibration.stop')}
            </Button>

            <p className={styles.hint}>{t('calibration.temporary')}</p>
        </HudPanel>
    )
}
