import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { Ruler, Save, RotateCcw, X } from 'lucide-react'

import { changeCalibration, sameDisplayGeometry } from '../../api/calibrationApi'

import { getDisplays } from '../../api/presentationApi'

import type { CalibrationState, CalibrationCommand } from '../../api/calibrationApi'

import { Button, Input } from '../../components/ui/Controls'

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

    const [spacingDraft, setSpacingDraft] = useState<number | null>(null)

    const profile = state?.profile

    const displaysQuery = useQuery({
        queryKey: ['presentation', 'displays'],
        queryFn: ({ signal }) => getDisplays(signal),

        refetchInterval: 1000,
        retry: false,
        staleTime: 0,
    })

    const displays = displaysQuery.data ?? []

    const display = displaysQuery.isSuccess && displays.length === 1 ? displays[0] : undefined

    const geometryChanged =
        profile != null &&
        display?.geometry != null &&
        !sameDisplayGeometry(profile.geometry, display.geometry)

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

    function startCalibration() {
        setSpacingDraft(profile?.spacing ?? 0)
        mutation.mutate('start')
    }

    function resetCalibration() {
        if (window.confirm(t('calibration.resetConfirm'))) {
            setSpacingDraft(null)
            mutation.mutate('reset')
        }
    }

    if (!state?.active) {
        return (
            <div className={styles.panel}>
                {profile && (
                    <div className={styles.savedProfile}>
                        <div className={styles.diameter}>
                            <span>{t('calibration.saved')}</span>

                            <StatusBadge tone={geometryChanged ? 'warning' : 'success'}>
                                {profile.cellSize}
                            </StatusBadge>
                        </div>

                        <p className={styles.hint}>
                            {t('calibration.savedSummary', {
                                diameter: profile.diameter,
                                spacing: profile.spacing,
                            })}
                        </p>

                        <p className={styles.hint}>
                            {profile.geometry.viewportWidth}
                            {' × '}
                            {profile.geometry.viewportHeight}
                            {' / DPR '}
                            {profile.geometry.devicePixelRatio}
                        </p>

                        {geometryChanged && (
                            <Alert tone="warning" title={t('calibration.geometryChanged')}>
                                {t('calibration.recalibrateHint')}
                            </Alert>
                        )}

                        {!display?.geometry && (
                            <p className={styles.hint}>{t('calibration.geometryUnknown')}</p>
                        )}
                    </div>
                )}

                <div className={styles.profileActions}>
                    <Button
                        variant="secondary"
                        disabled={busy || !state || failed}
                        onClick={startCalibration}
                    >
                        <Ruler size={18} aria-hidden="true" />

                        {profile ? t('calibration.repeat') : t('calibration.start')}
                    </Button>

                    {profile && (
                        <Button variant="ghost" disabled={busy} onClick={resetCalibration}>
                            <RotateCcw size={16} aria-hidden="true" />

                            {t('calibration.reset')}
                        </Button>
                    )}
                </div>

                {error && <Alert tone="danger" title={t('calibration.failed')} announce />}
            </div>
        )
    }

    const adjustments = [-10, -1, 1, 10] as const satisfies readonly CalibrationCommand[]

    const maxSpacing = Math.min(100, 400 - state.diameter)

    const spacing = Math.max(0, Math.min(maxSpacing, spacingDraft ?? profile?.spacing ?? 0))

    const displayReady =
        display?.status === 'Calibration' &&
        display.calibrationDiameter === state.diameter &&
        display.geometry != null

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

            <label className={styles.spacingField}>
                <span>{t('calibration.spacing')}</span>

                <Input
                    type="number"
                    min={0}
                    max={maxSpacing}
                    step={1}
                    value={spacing}
                    disabled={busy}
                    onChange={event => {
                        const value = Number(event.target.value)

                        if (Number.isFinite(value)) {
                            setSpacingDraft(Math.max(0, Math.min(maxSpacing, Math.trunc(value))))
                        }
                    }}
                />
            </label>

            <div className={styles.result}>
                <span>{t('calibration.cellSize')}</span>

                <output className={styles.diameterValue}>{state.diameter + spacing}</output>
            </div>

            {!displayReady && (
                <Alert tone="warning" title={t('calibration.waitingForDisplay')}>
                    {t('calibration.singleDisplayHint')}
                </Alert>
            )}

            {error && <Alert tone="danger" title={t('calibration.failed')} announce />}

            <Button
                disabled={busy || !displayReady}
                onClick={() => {
                    mutation.mutate({
                        diameter: state.diameter,
                        spacing,
                    })
                }}
            >
                <Save size={18} aria-hidden="true" />

                {t('calibration.confirm')}
            </Button>

            <Button
                variant="secondary"
                disabled={busy}
                onClick={() => {
                    mutation.mutate('stop')
                }}
            >
                <X size={18} aria-hidden="true" />

                {t('calibration.cancel')}
            </Button>

            <p className={styles.hint}>{t('calibration.cancelHint')}</p>
        </HudPanel>
    )
}
