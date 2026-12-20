import { useState } from 'react'
import type { FormEvent } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { createScene, getScene, updateScene } from '../../../api/sceneApi'

import { Button, Input, Select } from '../../../components/ui/Controls'

import { Alert, ProgressBar } from '../../../components/feedback/Feedback'

import { HudPanel } from '../../../components/layout/HudPanel'

import { AssetPicker } from '../../assets/components/AssetPicker'

import { presentationModes } from '../../../types/scene'

import { useApiErrorMessage } from '../../../i18n/useApiErrorMessage'

import type { Scene, PresentationMode } from '../../../types/scene'

import styles from '../SceneManagementPage.module.css'

interface SceneEditorProps {
    scene?: Scene
    onCancel: () => void
    onSaved: () => void
}

type ValidationError = 'invalidName' | 'assetRequired'

export function SceneEditor({ scene, onCancel, onSaved }: SceneEditorProps) {
    const { t } = useTranslation('scenes')
    const { t: common } = useTranslation('common')

    const queryClient = useQueryClient()

    const [name, setName] = useState(scene?.name ?? '')

    const [mode, setMode] = useState<PresentationMode>(scene?.presentationMode ?? 'Battlemap')

    const [assetId, setAssetId] = useState<string | null>(scene?.assetId ?? null)

    const [notes, setNotes] = useState(scene?.gmNotes ?? '')

    const [validationError, setValidationError] = useState<ValidationError | null>(null)

    const getErrorMessage = useApiErrorMessage()

    const save = useMutation({
        mutationFn: async () => {
            const input = {
                name: name.trim(),
                assetId,
                presentationMode: mode,
            }

            if (!scene) {
                return createScene(input)
            }

            const currentScene = await getScene(scene.id)

            return updateScene(scene.id, {
                ...input,
                configuration: currentScene.configuration,
                gmNotes: notes,
            })
        },

        retry: false,

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['scenes'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['assets'],
                }),
            ])

            onSaved()
        },
    })

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (save.isPending) {
            return
        }

        if (!name.trim() || name.trim().length > 120) {
            setValidationError('invalidName')
            return
        }

        if (mode !== 'Ambient' && !assetId) {
            setValidationError('assetRequired')
            return
        }

        setValidationError(null)
        save.mutate()
    }

    return (
        <HudPanel title={scene ? t('edit') : t('create')} accent="primary" animateIn={false}>
            <form className={styles.editor} onSubmit={handleSubmit}>
                <label className={styles.field}>
                    <span>{t('name')}</span>

                    <Input
                        value={name}
                        maxLength={120}
                        disabled={save.isPending}
                        aria-invalid={validationError === 'invalidName'}
                        onChange={event => {
                            setName(event.target.value)
                            setValidationError(null)
                        }}
                    />
                </label>

                <label className={styles.field}>
                    <span>{t('mode')}</span>

                    <Select
                        value={mode}
                        disabled={save.isPending}
                        onChange={event => {
                            setMode(event.target.value as PresentationMode)
                            setValidationError(null)
                        }}
                    >
                        {presentationModes.map(item => (
                            <option key={item} value={item}>
                                {t(`modes.${item}`)}
                            </option>
                        ))}
                    </Select>
                </label>

                <AssetPicker
                    value={assetId}
                    allowEmpty={mode === 'Ambient'}
                    disabled={save.isPending}
                    onChange={value => {
                        setAssetId(value)
                        setValidationError(null)
                    }}
                />

                {scene && (
                    <label className={styles.field}>
                        <span>{t('notes')}</span>

                        <textarea
                            className={styles.notes}
                            value={notes}
                            maxLength={10000}
                            rows={6}
                            disabled={save.isPending}
                            onChange={event => {
                                setNotes(event.target.value)
                            }}
                        />

                        <small>{t('notesHint')}</small>
                    </label>
                )}

                {validationError && <Alert tone="danger" title={t(validationError)} announce />}

                {save.isError && (
                    <Alert tone="danger" title={t('saveFailed')} announce>
                        {getErrorMessage(save.error)}
                    </Alert>
                )}

                {save.isPending && <ProgressBar label={t('saving')} showValue={false} />}

                <div className={styles.formActions}>
                    <Button variant="ghost" disabled={save.isPending} onClick={onCancel}>
                        {common('actions.cancel')}
                    </Button>

                    <Button type="submit" disabled={save.isPending}>
                        {scene ? common('actions.save') : t('create')}
                    </Button>
                </div>
            </form>
        </HudPanel>
    )
}
