import { useId, useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import {
    deviceSettingsQueryKey,
    getDeviceSettings,
    updateDeviceSettings,
} from '../../api/deviceApi'

import type { DeviceSettings } from '../../api/deviceApi'

import { defaultAppearance } from '../../themes/appearancePreferences'

import { defaultLanguage, isSupportedLanguage } from '../../i18n/languagePreferences'

import { Button, Checkbox, Select, Slider } from '../../components/ui/Controls'

import { Alert, Spinner } from '../../components/feedback/Feedback'

import { HudPanel } from '../../components/layout/HudPanel'
import { ThemePicker } from './ThemePicker'

import styles from './AppearanceSettings.module.css'

export function DeviceDisplaySettings() {
    const { t } = useTranslation('system')
    const { t: common } = useTranslation('common')

    const queryClient = useQueryClient()

    const intensityId = useId()
    const languageId = useId()

    const [draft, setDraft] = useState<DeviceSettings | null>(null)

    const query = useQuery({
        queryKey: deviceSettingsQueryKey,
        queryFn: ({ signal }) => getDeviceSettings(signal),
        staleTime: 0,
        retry: false,
        refetchOnWindowFocus: false,
    })

    const save = useMutation({
        mutationFn: updateDeviceSettings,

        onSuccess: result => {
            queryClient.setQueryData(deviceSettingsQueryKey, result)

            setDraft(null)
        },
    })

    const saved = query.data

    if (!saved) {
        return (
            <HudPanel title={t('appearance.display')} accent="primary">
                {query.isError ? (
                    <>
                        <Alert tone="danger" title={t('deviceSettings.loadFailed')} announce />

                        <Button
                            variant="secondary"
                            disabled={query.isFetching}
                            onClick={() => void query.refetch()}
                        >
                            {t('deviceSettings.retry')}
                        </Button>
                    </>
                ) : (
                    <Spinner label={t('deviceSettings.loading')} />
                )}
            </HudPanel>
        )
    }

    const settings = draft ?? saved

    const dirty =
        settings.theme !== saved.theme ||
        settings.neonIntensity !== saved.neonIntensity ||
        settings.animationsEnabled !== saved.animationsEnabled ||
        settings.language !== saved.language

    const isCyberpunk = settings.theme !== 'cloud'

    const update = (changes: Partial<DeviceSettings>) => {
        save.reset()

        setDraft(current => ({
            ...(current ?? saved),
            ...changes,
        }))
    }

    return (
        <HudPanel
            title={t('appearance.display')}
            subtitle={t('deviceSettings.description')}
            accent="primary"
            animateIn={false}
        >
            <fieldset
                className={styles.group}
                disabled={save.isPending}
                aria-label={t('appearance.display')}
            >
                <ThemePicker value={settings.theme} onChange={theme => update({ theme })} />

                <div className={styles.field}>
                    <div className={styles.rangeHeader}>
                        <label htmlFor={intensityId}>{t('appearance.neonIntensity')}</label>

                        <output htmlFor={intensityId} className={styles.value}>
                            {isCyberpunk ? settings.neonIntensity : 0}%
                        </output>
                    </div>

                    <Slider
                        id={intensityId}
                        min={0}
                        max={100}
                        step={1}
                        value={isCyberpunk ? settings.neonIntensity : 0}
                        disabled={!isCyberpunk}
                        onChange={event => {
                            update({
                                neonIntensity: event.currentTarget.valueAsNumber,
                            })
                        }}
                    />

                    {!isCyberpunk && (
                        <p className={styles.description}>{t('appearance.cloudNotice')}</p>
                    )}
                </div>

                <div className={styles.motionRow}>
                    <Checkbox
                        variant="switch"
                        checked={settings.animationsEnabled}
                        onChange={event => {
                            update({
                                animationsEnabled: event.currentTarget.checked,
                            })
                        }}
                    >
                        {t('appearance.animations')}
                    </Checkbox>
                </div>

                <div className={styles.field}>
                    <label htmlFor={languageId}>{common('language.display')}</label>

                    <Select
                        id={languageId}
                        value={settings.language}
                        onChange={event => {
                            const language = event.currentTarget.value

                            if (isSupportedLanguage(language)) {
                                update({ language })
                            }
                        }}
                    >
                        <option value="pl" lang="pl">
                            {common('language.polish')}
                        </option>

                        <option value="en" lang="en">
                            {common('language.english')}
                        </option>
                    </Select>
                </div>

                <Button
                    disabled={!dirty || save.isPending || query.isFetching}
                    onClick={() => save.mutate(settings)}
                >
                    {save.isPending ? t('deviceSettings.saving') : t('deviceSettings.save')}
                </Button>

                <Button
                    variant="ghost"
                    disabled={!dirty}
                    onClick={() => {
                        setDraft(null)
                        save.reset()
                    }}
                >
                    {t('deviceSettings.discard')}
                </Button>

                <Button
                    variant="secondary"
                    onClick={() => {
                        update({
                            ...defaultAppearance,
                            language: defaultLanguage,
                        })
                    }}
                >
                    {t('appearance.reset')}
                </Button>
            </fieldset>

            {dirty && <Alert tone="info" title={t('deviceSettings.unsaved')} />}

            {save.isSuccess && !dirty && (
                <Alert tone="success" title={t('deviceSettings.saved')} announce />
            )}

            {save.isError && (
                <Alert tone="danger" title={t('deviceSettings.saveFailed')} announce />
            )}

            <p className={styles.description}>{t('deviceSettings.persistenceHint')}</p>
        </HudPanel>
    )
}
