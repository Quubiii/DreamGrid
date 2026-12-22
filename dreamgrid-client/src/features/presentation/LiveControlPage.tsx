import { useState } from 'react'

import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Eye, EyeOff, House, RefreshCw, Monitor } from 'lucide-react'

import { getScene, getScenes } from '../../api/sceneApi'

import {
    getPresentation,
    publishScene,
    setBlackout,
    showWelcome,
    updateLiveFogOfWar,
} from '../../api/presentationApi'

import { ApiError } from '../../api/httpClient'

import { Button, Select } from '../../components/ui/Controls'

import { Alert, ProgressBar, StatusBadge } from '../../components/feedback/Feedback'

import { HudPanel } from '../../components/layout/HudPanel'

import { SceneVisualEditor } from '../scenes/components/SceneVisualEditor'

import { LiveSceneDisplay } from './components/LiveSceneDisplay'
import { usePresentation } from './hooks/usePresentation'

import { DisplayFeedbackPanel } from './components/DisplayFeedbackPanel'

import type { Scene } from '../../types/scene'
import type { PresentationState, LiveFogOfWarInput } from '../../types/presentation'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './LiveControlPage.module.css'

import { gridsEqual } from '../scenes/rendering/gridGeometry'

import { useCalibration } from '../calibration/useCalibration'

import { CalibrationPanel } from '../calibration/CalibrationPanel'

import { CalibrationOverlay } from '../calibration/CalibrationOverlay'

import { fogsEqual } from '../scenes/rendering/fogGeometry'

import { LiveFogOfWarPanel } from './components/LiveFogOfWarPanel'

type LiveOperation =
    | {
          kind: 'publish'
          scene: Scene
      }
    | {
          kind: 'blackout'
          enabled: boolean
      }
    | {
          kind: 'welcome'
      }
    | {
          kind: 'fog'
          input: LiveFogOfWarInput
      }

class PreviewChangedError extends Error {}

function matchesPreview(current: Scene, expected: Scene): boolean {
    const a = current.configuration
    const b = expected.configuration

    return (
        current.assetId === expected.assetId &&
        current.presentationMode === expected.presentationMode &&
        a.backgroundColor === b.backgroundColor &&
        a.frameColor === b.frameColor &&
        a.frameWidth === b.frameWidth &&
        a.transform.offsetX === b.transform.offsetX &&
        a.transform.offsetY === b.transform.offsetY &&
        a.transform.scale === b.transform.scale &&
        a.transform.rotationDegrees === b.transform.rotationDegrees &&
        a.transform.fitMode === b.transform.fitMode &&
        gridsEqual(a.grid, b.grid) &&
        fogsEqual(a.fogOfWar, b.fogOfWar)
    )
}

export function LiveControlPage() {
    const { t } = useTranslation('live')
    const { t: common } = useTranslation('common')
    const { t: navigation } = useTranslation('navigation')
    const { t: sceneText } = useTranslation('scenes')
    const { t: system } = useTranslation('system')

    const queryClient = useQueryClient()

    const presentation = usePresentation()

    const calibration = useCalibration()

    const calibrationActive = calibration.data?.active === true

    const calibrationBusy =
        useIsMutating({
            mutationKey: ['calibration', 'command'],
        }) > 0

    const [selectedId, setSelectedId] = useState('')
    const [editorBlocked, setEditorBlocked] = useState(false)

    const [acknowledgedState, setAcknowledgedState] = useState<PresentationState | null>(null)

    const scenesQuery = useQuery({
        queryKey: ['scenes'],
        queryFn: ({ signal }) => getScenes(signal),
        staleTime: 15_000,
        retry: false,
        refetchOnMount: 'always',
    })

    const scenes = scenesQuery.data ?? []

    const selectedScene = scenes.find(scene => scene.id === selectedId) ?? null

    const receivedState = presentation.state

    const state =
        acknowledgedState &&
        (receivedState === null || acknowledgedState.revision > receivedState.revision)
            ? acknowledgedState
            : receivedState

    const publishedScene = scenes.find(scene => scene.id === state?.scene?.sceneId) ?? null

    const blackout = state?.mode === 'Blackout'

    const operation = useMutation({
        mutationFn: async (input: LiveOperation): Promise<PresentationState> => {
            switch (input.kind) {
                case 'publish': {
                    const current = await getScene(input.scene.id)

                    if (!matchesPreview(current, input.scene)) {
                        throw new PreviewChangedError()
                    }

                    return publishScene(input.scene.id)
                }

                case 'blackout':
                    return setBlackout(input.enabled)

                case 'welcome':
                    return showWelcome()

                case 'fog':
                    return updateLiveFogOfWar(input.input)
            }
        },

        retry: false,

        onSuccess: (result, input) => {
            setAcknowledgedState(previous =>
                !previous || result.revision > previous.revision ? result : previous,
            )

            if (input.kind !== 'fog') {
                void queryClient.invalidateQueries({
                    queryKey: ['assets'],
                })
            }
        },

        onError: async (error, input) => {
            if (input.kind !== 'fog' || !(error instanceof ApiError) || error.status !== 409) {
                return
            }

            try {
                const current = await getPresentation(AbortSignal.timeout(5000))

                setAcknowledgedState(previous =>
                    !previous || current.revision > previous.revision ? current : previous,
                )
            } catch {
                // The existing presentation connection will
                // attempt to synchronize the state again.
            }
        },
    })

    const busy = operation.isPending

    const canControl =
        presentation.isConnected &&
        state !== null &&
        !busy &&
        !calibrationBusy &&
        !calibration.isError &&
        calibration.data?.active === false

    const connectionTone =
        presentation.connectionStatus === 'connected'
            ? 'success'
            : presentation.connectionStatus === 'disconnected'
              ? 'danger'
              : 'warning'

    function selectScene(id: string) {
        setEditorBlocked(false)
        setSelectedId(id)
    }

    function closeEditor() {
        setSelectedId('')
        setEditorBlocked(false)
    }

    function getOperationError(error: unknown): string | null {
        if (error instanceof PreviewChangedError) {
            return t('sceneChanged')
        }

        if (error instanceof ApiError) {
            if (error.status === 404) {
                return t('sceneUnavailable')
            }
            if (error.status === 409) {
                return operation.variables?.kind === 'fog'
                    ? t('fog.conflict')
                    : t('assetUnavailable')
            }

            if (error.status === 503 && error.message === 'Backend unavailable') {
                return system('backend.unavailable')
            }
        }

        return null
    }

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{t('title')}</h1>

                <p className={layout.pageDescription}>{t('description')}</p>
            </header>

            <div className={styles.connectionBar}>
                <StatusBadge tone={connectionTone}>
                    {t(`connection.${presentation.connectionStatus}`)}
                </StatusBadge>

                {state && (
                    <span className={styles.revision}>
                        {t('revision')}: {state.revision}
                    </span>
                )}
            </div>

            {!presentation.isConnected && (
                <Alert
                    tone="warning"
                    title={t(`connection.${presentation.connectionStatus}`)}
                    announce
                >
                    {t('disconnectedHint')}
                </Alert>
            )}

            {operation.isPending && <ProgressBar label={t('publishing')} showValue={false} />}

            {operation.isError && (
                <Alert tone="danger" title={t('operationFailed')} announce>
                    {getOperationError(operation.error)}
                </Alert>
            )}

            {operation.isSuccess && <Alert tone="success" title={t('published')} announce />}

            <HudPanel title={t('selectScene')} accent="neutral" animateIn={false}>
                <div className={styles.selectionToolbar}>
                    <label className={styles.sceneField}>
                        <span>{t('selectScene')}</span>

                        <Select
                            value={selectedId}
                            disabled={
                                editorBlocked ||
                                busy ||
                                scenesQuery.isPending ||
                                scenes.length === 0
                            }
                            onChange={event => {
                                selectScene(event.target.value)
                            }}
                        >
                            <option value="">{t('selectPlaceholder')}</option>

                            {scenes.map(scene => (
                                <option key={scene.id} value={scene.id}>
                                    {scene.name}
                                </option>
                            ))}
                        </Select>
                    </label>

                    <Button
                        variant="secondary"
                        disabled={editorBlocked || busy || scenesQuery.isFetching}
                        onClick={() => {
                            void scenesQuery.refetch()
                        }}
                    >
                        <RefreshCw size={18} aria-hidden="true" />

                        {common('actions.refresh')}
                    </Button>
                </div>

                {editorBlocked && !busy && <p className={styles.hint}>{t('selectionLocked')}</p>}

                {scenesQuery.isPending && (
                    <ProgressBar label={sceneText('loading')} showValue={false} />
                )}

                {scenesQuery.isError && (
                    <Alert tone="danger" title={sceneText('failed')} announce>
                        <Button
                            variant="secondary"
                            disabled={scenesQuery.isFetching}
                            onClick={() => {
                                void scenesQuery.refetch()
                            }}
                        >
                            {common('actions.retry')}
                        </Button>
                    </Alert>
                )}

                {scenesQuery.isSuccess && scenes.length === 0 && (
                    <p className={styles.hint}>{t('noScenes')}</p>
                )}

                {!editorBlocked && !busy && (
                    <Link className={styles.navigationLink} to="/admin/scenes">
                        {t('manageScenes')}
                    </Link>
                )}
            </HudPanel>

            <div className={styles.columns}>
                <div className={styles.privateColumn}>
                    <h2 className={styles.columnHeading}>
                        <EyeOff size={18} aria-hidden="true" />

                        {t('privatePreview')}
                    </h2>

                    {selectedScene ? (
                        <SceneVisualEditor
                            key={selectedScene.id}
                            scene={selectedScene}
                            onClose={closeEditor}
                            onEditingChange={setEditorBlocked}
                            publishDisabled={!canControl}
                            locked={busy}
                            onPublish={scene => {
                                if (canControl) {
                                    operation.mutate({
                                        kind: 'publish',
                                        scene,
                                    })
                                }
                            }}
                        />
                    ) : (
                        <HudPanel title={t('privatePreview')} accent="secondary" animateIn={false}>
                            <div className={styles.placeholder}>
                                <EyeOff size={36} aria-hidden="true" />

                                <p>{t('noSelection')}</p>
                            </div>
                        </HudPanel>
                    )}

                    {selectedScene && (
                        <HudPanel title={t('notes')} accent="neutral" animateIn={false}>
                            <p className={styles.notes}>
                                {selectedScene.gmNotes.trim() || t('notesEmpty')}
                            </p>
                        </HudPanel>
                    )}
                </div>

                <div className={styles.liveColumn}>
                    <h2 className={styles.columnHeading}>
                        <Monitor size={18} aria-hidden="true" />

                        {t('livePreview')}
                    </h2>

                    <HudPanel
                        title={t('livePreview')}
                        subtitle={t('liveDescription')}
                        accent="primary"
                        animateIn={false}
                        actions={
                            state ? (
                                <StatusBadge
                                    tone={
                                        calibrationActive || state.mode === 'Blackout'
                                            ? 'warning'
                                            : 'success'
                                    }
                                >
                                    {calibrationActive
                                        ? t('calibration.active')
                                        : t(`modes.${state.mode}`)}
                                </StatusBadge>
                            ) : undefined
                        }
                    >
                        <div className={styles.liveFrame}>
                            {state && state.mode !== 'Welcome' ? (
                                <LiveSceneDisplay
                                    scene={state.scene}
                                    blackout={blackout}
                                    embedded
                                />
                            ) : (
                                <div className={styles.displayPlaceholder}>
                                    {state ? (
                                        <>
                                            <span className={styles.displayBrand}>DREAM//GRID</span>

                                            <span>{t('modes.Welcome')}</span>
                                        </>
                                    ) : (
                                        <span>{t('waiting')}</span>
                                    )}
                                </div>
                            )}

                            {calibrationActive && calibration.data && (
                                <CalibrationOverlay diameter={calibration.data.diameter} embedded />
                            )}
                        </div>

                        <div className={styles.calibrationControls} data-active={calibrationActive}>
                            <CalibrationPanel
                                state={calibration.data}
                                disabled={
                                    !presentation.isConnected ||
                                    busy ||
                                    calibration.isError ||
                                    state === null
                                }
                                failed={calibration.isError}
                            />
                        </div>

                        {state?.scene && (
                            <div className={styles.sceneDetails}>
                                <span className={styles.hint}>{t('currentScene')}</span>

                                <strong>{publishedScene?.name ?? state.scene.sceneId}</strong>

                                <span className={styles.hint}>
                                    {sceneText(`modes.${state.scene.presentationMode}`)}
                                </span>
                            </div>
                        )}

                        {blackout && (
                            <Alert tone="warning" title={t('modes.Blackout')}>
                                {t('blackoutHint')}
                            </Alert>
                        )}

                        <div className={styles.liveActions}>
                            <Button
                                variant={blackout ? 'primary' : 'danger'}
                                disabled={!canControl}
                                onClick={() => {
                                    operation.mutate({
                                        kind: 'blackout',
                                        enabled: !blackout,
                                    })
                                }}
                            >
                                {blackout ? (
                                    <Eye size={18} aria-hidden="true" />
                                ) : (
                                    <EyeOff size={18} aria-hidden="true" />
                                )}

                                {blackout ? t('restore') : t('blackout')}
                            </Button>

                            <Button
                                variant="secondary"
                                disabled={!canControl || state?.mode === 'Welcome'}
                                onClick={() => {
                                    operation.mutate({
                                        kind: 'welcome',
                                    })
                                }}
                            >
                                <House size={18} aria-hidden="true" />

                                {t('welcome')}
                            </Button>
                        </div>
                    </HudPanel>

                    {state?.scene && (
                        <LiveFogOfWarPanel
                            scene={state.scene}
                            sourceScene={publishedScene}
                            disabled={!canControl}
                            onChange={input => {
                                if (!canControl || !state.scene) {
                                    return
                                }

                                operation.mutate({
                                    kind: 'fog',
                                    input: {
                                        ...input,
                                        sceneId: state.scene.sceneId,
                                        expectedRevision: state.revision,
                                    },
                                })
                            }}
                        />
                    )}

                    <DisplayFeedbackPanel revision={state?.revision ?? null} />
                </div>
            </div>
        </section>
    )
}
