import { useState } from 'react'

import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'

import {
    Eye,
    EyeOff,
    House,
    RefreshCw,
    Monitor,
    Maximize,
    Minimize,
    Map as MapIcon,
} from 'lucide-react'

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
import { PresentationWorkspace } from './components/PresentationWorkspace'

import type { Scene } from '../../types/scene'
import type {
    PresentationState,
    LiveFogOfWarInput,
    LiveFogOfWarOperation,
} from '../../types/presentation'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './LiveControlPage.module.css'

import { gridsEqual } from '../scenes/rendering/gridGeometry'

import { useCalibration } from '../calibration/useCalibration'

import { CalibrationPanel } from '../calibration/CalibrationPanel'

import { CalibrationOverlay } from '../calibration/CalibrationOverlay'

import { fogsEqual } from '../scenes/rendering/fogGeometry'

import { LiveFogOfWarPanel } from './components/LiveFogOfWarPanel'

import { useGameSessions } from '../sessions/useGameSessions'
import { isOpenSession } from '../../types/session'

import { LiveGmMap } from './components/LiveGmMap'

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
    | {
          kind: 'present'
          sceneId: string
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
    const { t: sceneText } = useTranslation('scenes')
    const { t: system } = useTranslation('system')
    const { t: sessionText } = useTranslation('sessions')

    const [searchParams, setSearchParams] = useSearchParams()

    const focusMode = searchParams.get('focus') === '1'

    function toggleFocusMode() {
        if (!focusMode && (editorBlocked || busy || calibrationActive)) {
            return
        }

        const next = new URLSearchParams(searchParams)

        if (focusMode) {
            next.delete('focus')
        } else {
            next.set('focus', '1')
        }

        setSearchParams(next, { replace: true })
    }

    const sessionsQuery = useGameSessions()

    const activeSession = sessionsQuery.data?.find(isOpenSession) ?? null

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

    const queueOrder = new Map(
        (activeSession?.sceneIds ?? []).map((id, index) => [id, index] as const),
    )

    const orderedScenes = [...scenes].sort(
        (first, second) =>
            (queueOrder.get(first.id) ?? Number.MAX_SAFE_INTEGER) -
            (queueOrder.get(second.id) ?? Number.MAX_SAFE_INTEGER),
    )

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

                case 'present':
                    return publishScene(input.sceneId)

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

            if (input.kind === 'publish' || input.kind === 'present') {
                setSelectedId('')
                setEditorBlocked(false)

                void queryClient.invalidateQueries({
                    queryKey: ['sessions'],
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

    function changeFog(input: LiveFogOfWarOperation) {
        if (!canControl || !state?.scene) {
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
    }

    function closeEditor() {
        setSelectedId('')
        setEditorBlocked(false)
    }

    function presentScene(sceneId: string) {
        if (
            !canControl ||
            editorBlocked ||
            !sessionsQuery.isSuccess ||
            !scenesQuery.isSuccess ||
            !activeSession?.sceneIds.includes(sceneId) ||
            !scenes.some(scene => scene.id === sceneId) ||
            state?.scene?.sceneId === sceneId
        ) {
            return
        }

        operation.mutate({
            kind: 'present',
            sceneId,
        })
    }

    function toggleBlackout() {
        if (!canControl) {
            return
        }

        operation.mutate({
            kind: 'blackout',
            enabled: !blackout,
        })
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

    if (focusMode && !editorBlocked) {
        return (
            <PresentationWorkspace
                state={state}
                sourceScene={publishedScene}
                session={activeSession}
                scenes={scenes}
                queueReady={sessionsQuery.isSuccess && scenesQuery.isSuccess}
                connectionStatus={presentation.connectionStatus}
                canControl={canControl}
                busy={busy}
                calibrationDiameter={
                    calibrationActive ? (calibration.data?.diameter ?? null) : null
                }
                error={
                    operation.isError
                        ? (getOperationError(operation.error) ?? t('operationFailed'))
                        : null
                }
                onPublish={presentScene}
                onFogChange={changeFog}
                onBlackout={toggleBlackout}
                onExit={toggleFocusMode}
            />
        )
    }

    return (
        <section className={`${layout.page} ${styles.commandPage}`} data-focus={focusMode}>
            <header className={styles.commandHeader}>
                <div className={styles.commandIdentity}>
                    <span className={layout.pageEyebrow}>DREAM//GRID // GM COMMAND</span>

                    <h1 className={styles.commandTitle}>{t('command.title')}</h1>

                    <p className={layout.pageDescription}>{t('description')}</p>
                </div>

                <Button
                    variant="secondary"
                    aria-pressed={focusMode}
                    onClick={toggleFocusMode}
                    disabled={!focusMode && (editorBlocked || busy || calibrationActive)}
                >
                    {focusMode ? (
                        <Minimize size={18} aria-hidden="true" />
                    ) : (
                        <Maximize size={18} aria-hidden="true" />
                    )}

                    {focusMode ? t('command.exitFocus') : t('command.enterFocus')}
                </Button>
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
                {activeSession && (
                    <div className={styles.queueSection}>
                        <div className={styles.queueHeader}>
                            <div className={styles.queueIdentity}>
                                <span className={styles.hint}>{sessionText('active')}</span>

                                <strong>{activeSession.name}</strong>
                            </div>

                            <StatusBadge
                                tone={activeSession.status === 'Paused' ? 'warning' : 'success'}
                            >
                                {sessionText(`status.${activeSession.status}`)}
                            </StatusBadge>
                        </div>

                        {activeSession.sceneIds.length === 0 ? (
                            <p className={styles.hint}>{sessionText('queue.empty')}</p>
                        ) : (
                            <div
                                className={styles.queueStrip}
                                role="group"
                                aria-label={sessionText('queue.title')}
                            >
                                {activeSession.sceneIds.map((id, index) => {
                                    const queuedScene = scenes.find(scene => scene.id === id)

                                    const isLive = state?.scene?.sceneId === id
                                    const isSelected = selectedId === id

                                    return (
                                        <button
                                            key={id}
                                            type="button"
                                            className={styles.queueCard}
                                            data-live={isLive}
                                            aria-pressed={isSelected}
                                            disabled={editorBlocked || busy || !queuedScene}
                                            onClick={() => selectScene(id)}
                                        >
                                            <span className={styles.queueIndex}>
                                                SCN // {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <strong>{queuedScene?.name ?? id}</strong>

                                            <span className={styles.queueStatus}>
                                                {isLive
                                                    ? 'LIVE'
                                                    : isSelected
                                                      ? 'PREVIEW'
                                                      : 'STANDBY'}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        )}

                        <p className={styles.hint}>{sessionText('queue.restoreHint')}</p>

                        {!editorBlocked && !busy && (
                            <Link className={styles.navigationLink} to="/admin/sessions">
                                {sessionText('queue.title')}
                            </Link>
                        )}
                    </div>
                )}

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

                            {orderedScenes.map(scene => (
                                <option key={scene.id} value={scene.id}>
                                    {queueOrder.has(scene.id)
                                        ? `${String((queueOrder.get(scene.id) ?? 0) + 1).padStart(
                                              2,
                                              '0',
                                          )} // `
                                        : ''}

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
                    <div className={styles.workspaceHeading}>
                        <h2 className={styles.columnHeading}>
                            {selectedScene ? (
                                <EyeOff size={18} aria-hidden="true" />
                            ) : (
                                <MapIcon size={18} aria-hidden="true" />
                            )}

                            {selectedScene ? t('privatePreview') : t('command.gmMap')}
                        </h2>

                        {selectedScene && (
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={editorBlocked || busy}
                                onClick={closeEditor}
                            >
                                {t('command.backToLive')}
                            </Button>
                        )}
                    </div>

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
                    ) : state?.scene ? (
                        <LiveGmMap
                            scene={state.scene}
                            sourceScene={publishedScene}
                            disabled={!canControl}
                            onChange={changeFog}
                        />
                    ) : (
                        <HudPanel title={t('command.gmMap')} accent="secondary" animateIn={false}>
                            <div className={styles.placeholder}>
                                <MapIcon size={40} aria-hidden="true" />

                                <p>{t('noSelection')}</p>
                            </div>
                        </HudPanel>
                    )}

                    {(selectedScene ?? publishedScene) && (
                        <HudPanel
                            title={t('notes')}
                            accent="neutral"
                            animateIn={false}
                            actions={<StatusBadge tone="info">{t('command.private')}</StatusBadge>}
                        >
                            <p className={styles.notes}>
                                {(selectedScene ?? publishedScene)?.gmNotes.trim() ||
                                    t('notesEmpty')}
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
                    </HudPanel>

                    {state?.scene && (
                        <LiveFogOfWarPanel
                            scene={state.scene}
                            sourceScene={publishedScene}
                            disabled={!canControl}
                            onChange={changeFog}
                        />
                    )}

                    <DisplayFeedbackPanel revision={state?.revision ?? null} />
                </div>
            </div>
        </section>
    )
}
