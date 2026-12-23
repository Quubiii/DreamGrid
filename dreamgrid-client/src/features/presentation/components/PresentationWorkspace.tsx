import { useEffect } from 'react'

import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import {
    ChevronLeft,
    ChevronRight,
    Eye,
    EyeOff,
    Minimize,
    Monitor,
    Map as MapIcon,
    BookOpen,
} from 'lucide-react'

import { Button } from '../../../components/ui/Controls'

import { Alert, StatusBadge } from '../../../components/feedback/Feedback'

import { resolveFog, supportsFog } from '../../scenes/rendering/fogGeometry'

import { CalibrationOverlay } from '../../calibration/CalibrationOverlay'

import { LiveGmMap } from './LiveGmMap'
import { LiveSceneDisplay } from './LiveSceneDisplay'
import { LiveFogOfWarPanel } from './LiveFogOfWarPanel'

import type { Scene } from '../../../types/scene'
import type { GameSession } from '../../../types/session'

import type {
    PresentationState,
    PresentationConnectionStatus,
    LiveFogOfWarOperation,
} from '../../../types/presentation'

import { LogoutButton } from '../../auth/LogoutButton'

import styles from './PresentationWorkspace.module.css'

interface PresentationWorkspaceProps {
    state: PresentationState | null
    sourceScene: Scene | null

    session: GameSession | null
    scenes: Scene[]
    queueReady: boolean

    connectionStatus: PresentationConnectionStatus
    canControl: boolean
    busy: boolean

    calibrationDiameter: number | null

    error: string | null

    onPublish: (sceneId: string) => void
    onFogChange: (input: LiveFogOfWarOperation) => void
    onBlackout: () => void
    onExit: () => void
}

export function PresentationWorkspace({
    state,
    sourceScene,
    session,
    scenes,
    queueReady,
    connectionStatus,
    canControl,
    busy,
    calibrationDiameter,
    error,
    onPublish,
    onFogChange,
    onBlackout,
    onExit,
}: PresentationWorkspaceProps) {
    const { t } = useTranslation('live')
    const { t: sceneText } = useTranslation('scenes')
    const { t: sessionText } = useTranslation('sessions')

    const scene = state?.scene ?? null

    const blackout = state?.mode === 'Blackout'

    const connected = connectionStatus === 'connected'

    const calibrating = calibrationDiameter !== null

    const queue = session?.sceneIds ?? []

    const currentIndex = queue.findIndex(id => id === scene?.sceneId)

    const previousId = currentIndex > 0 ? queue[currentIndex - 1] : undefined

    const nextId = queue[currentIndex + 1]

    const previousScene = scenes.find(item => item.id === previousId)

    const nextScene = scenes.find(item => item.id === nextId)

    const canNavigate = canControl && queueReady && session !== null

    const fog = resolveFog(scene?.configuration.fogOfWar)

    const hasFog = scene !== null && scene.asset !== null && supportsFog(scene.presentationMode)

    const canChangeFog = canControl && hasFog && fog.mode !== 'Disabled'

    const allRevealed = fog.zones.every(zone => zone.isRevealed)

    const allConcealed = fog.zones.every(zone => !zone.isRevealed)

    // Keyboard shortcuts

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (
                event.defaultPrevented ||
                event.repeat ||
                event.isComposing ||
                event.ctrlKey ||
                event.altKey ||
                event.metaKey ||
                event.shiftKey
            ) {
                return
            }

            const target = event.target

            if (
                target instanceof Element &&
                target.closest('input, textarea, select, [contenteditable="true"]')
            ) {
                return
            }

            if (event.key === 'Escape') {
                event.preventDefault()
                onExit()
                return
            }

            if (
                target instanceof Element &&
                target.closest('button, a, summary, [role="button"], [role="dialog"]')
            ) {
                return
            }

            if (event.key === 'ArrowLeft' && canNavigate && previousScene) {
                event.preventDefault()
                onPublish(previousScene.id)
            }

            if (event.key === 'ArrowRight' && canNavigate && nextScene) {
                event.preventDefault()
                onPublish(nextScene.id)
            }

            if (event.key.toLowerCase() === 'b' && canControl) {
                event.preventDefault()
                onBlackout()
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [canControl, canNavigate, previousScene, nextScene, onPublish, onBlackout, onExit])

    return (
        <section className={styles.workspace}>
            <header className={styles.header}>
                <div className={styles.identity}>
                    <span className={styles.eyebrow}>DREAM//GRID // PRESENTATION</span>

                    <h1 className={styles.title}>{session?.name ?? t('presenter.title')}</h1>
                </div>

                <div className={styles.headerActions}>
                    <StatusBadge tone={connected ? 'success' : 'warning'}>
                        {t(`connection.${connectionStatus}`)}
                    </StatusBadge>

                    {session?.status === 'Paused' && (
                        <StatusBadge tone="warning">{sessionText('status.Paused')}</StatusBadge>
                    )}

                    <Button
                        variant={blackout ? 'primary' : 'danger'}
                        disabled={!canControl}
                        onClick={onBlackout}
                    >
                        {blackout ? <Eye size={18} /> : <EyeOff size={18} />}

                        {blackout ? t('restore') : t('blackout')}
                    </Button>

                    <Button variant="secondary" onClick={onExit}>
                        <Minimize size={18} />

                        {t('presenter.exit')}
                    </Button>
                    <LogoutButton />
                </div>
            </header>

            <div className={styles.messages}>
                {!connected && (
                    <Alert tone="warning" title={t(`connection.${connectionStatus}`)} announce>
                        {t('disconnectedHint')}
                    </Alert>
                )}

                {error && (
                    <Alert tone="danger" title={t('operationFailed')} announce>
                        {error}
                    </Alert>
                )}

                {calibrating && (
                    <Alert tone="warning" title={t('calibration.active')}>
                        {t('presenter.calibrationHint')}
                    </Alert>
                )}
            </div>

            <div className={styles.columns}>
                <div className={styles.tacticalColumn}>
                    <div className={styles.sceneHeading}>
                        <span className={styles.eyebrow}>
                            {currentIndex >= 0
                                ? `SCN // ${String(currentIndex + 1).padStart(2, '0')}`
                                : 'GM // VIEW'}
                        </span>

                        <h2>{sourceScene?.name ?? t('currentScene')}</h2>
                    </div>

                    <div className={styles.mapArea}>
                        {scene ? (
                            <LiveGmMap
                                scene={scene}
                                sourceScene={sourceScene}
                                disabled={!canChangeFog}
                                onChange={onFogChange}
                                compact
                            />
                        ) : (
                            <div className={styles.emptyMap}>
                                <MapIcon size={64} />

                                <h2>{t('presenter.ready')}</h2>

                                <p>{t('presenter.readyHint')}</p>

                                {nextScene && (
                                    <Button
                                        disabled={!canNavigate}
                                        onClick={() => {
                                            onPublish(nextScene.id)
                                        }}
                                    >
                                        {t('presenter.first')}

                                        <ChevronRight size={18} />
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>

                    {hasFog && (
                        <div className={styles.quickControls}>
                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={!canChangeFog || allRevealed}
                                onClick={() => {
                                    onFogChange({
                                        isRevealed: true,
                                    })
                                }}
                            >
                                <Eye size={16} />

                                {sceneText('fog.revealAll')}
                            </Button>

                            <Button
                                variant="secondary"
                                size="sm"
                                disabled={!canChangeFog || allConcealed}
                                onClick={() => {
                                    onFogChange({
                                        isRevealed: false,
                                    })
                                }}
                            >
                                <EyeOff size={16} />

                                {sceneText('fog.concealAll')}
                            </Button>

                            <span className={styles.muted}>
                                {sceneText(`fog.modes.${fog.mode}`)}
                            </span>
                        </div>
                    )}

                    {scene && (
                        <details key={scene.sceneId} className={styles.details} open>
                            <summary>
                                <BookOpen size={16} />

                                {t('notes')}
                            </summary>

                            <p className={styles.notes}>
                                {sourceScene?.gmNotes.trim() || t('notesEmpty')}
                            </p>
                        </details>
                    )}
                </div>

                <aside className={styles.sidebar}>
                    <section className={styles.previewPanel}>
                        <h2 className={styles.panelTitle}>
                            <Monitor size={16} />

                            {t('presenter.playerView')}
                        </h2>

                        <div className={styles.preview}>
                            {calibrationDiameter !== null ? (
                                <CalibrationOverlay diameter={calibrationDiameter} embedded />
                            ) : state && state.mode !== 'Welcome' ? (
                                <LiveSceneDisplay scene={scene} blackout={blackout} embedded />
                            ) : (
                                <div className={styles.previewPlaceholder}>
                                    <strong>DREAM//GRID</strong>

                                    <span>{state ? t('modes.Welcome') : t('waiting')}</span>
                                </div>
                            )}
                        </div>

                        <span className={styles.muted} aria-live="polite">
                            {calibrating
                                ? t('calibration.active')
                                : busy
                                  ? t('publishing')
                                  : state
                                    ? t(`modes.${state.mode}`)
                                    : t('waiting')}
                        </span>
                    </section>

                    <section className={styles.queuePanel}>
                        <div className={styles.queueHeader}>
                            <h2 className={styles.panelTitle}>{sessionText('queue.title')}</h2>

                            <span className={styles.muted}>{queue.length}</span>
                        </div>

                        {!queueReady ? (
                            <p className={styles.muted}>{t('presenter.queueUnavailable')}</p>
                        ) : !session ? (
                            <div className={styles.emptyQueue}>
                                <p className={styles.muted}>{t('presenter.noSession')}</p>

                                <Link to="/admin/sessions" className={styles.link}>
                                    {sessionText('title')}
                                </Link>
                            </div>
                        ) : queue.length === 0 ? (
                            <div className={styles.emptyQueue}>
                                <p className={styles.muted}>{sessionText('queue.empty')}</p>

                                <Link to="/admin/sessions" className={styles.link}>
                                    {sessionText('queue.title')}
                                </Link>
                            </div>
                        ) : (
                            <ol className={styles.queue}>
                                {queue.map((id, index) => {
                                    const queuedScene = scenes.find(item => item.id === id)

                                    const isCurrent = id === scene?.sceneId

                                    return (
                                        <li key={id}>
                                            <button
                                                type="button"
                                                className={styles.queueItem}
                                                aria-current={isCurrent ? 'true' : undefined}
                                                disabled={!canNavigate || !queuedScene || isCurrent}
                                                onClick={() => {
                                                    onPublish(id)
                                                }}
                                            >
                                                <span className={styles.queueIndex}>
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>

                                                <span className={styles.queueName}>
                                                    <strong>{queuedScene?.name ?? id}</strong>

                                                    {isCurrent ? (
                                                        <small>
                                                            {blackout ? 'BLACKOUT' : 'LIVE'}
                                                        </small>
                                                    ) : queuedScene ? (
                                                        <small>
                                                            {sceneText(
                                                                `modes.${queuedScene.presentationMode}`,
                                                            )}
                                                        </small>
                                                    ) : null}
                                                </span>

                                                <ChevronRight size={16} aria-hidden="true" />
                                            </button>
                                        </li>
                                    )
                                })}
                            </ol>
                        )}
                    </section>

                    {scene && hasFog && (
                        <details className={styles.details}>
                            <summary>{t('presenter.advancedFog')}</summary>

                            <LiveFogOfWarPanel
                                scene={scene}
                                sourceScene={sourceScene}
                                disabled={!canControl}
                                onChange={onFogChange}
                            />
                        </details>
                    )}
                </aside>
            </div>

            <footer className={styles.footer}>
                <Button
                    variant="secondary"
                    disabled={!canNavigate || !previousScene}
                    onClick={() => {
                        if (previousScene) {
                            onPublish(previousScene.id)
                        }
                    }}
                >
                    <ChevronLeft size={20} />

                    {t('presenter.previous')}
                </Button>

                <div className={styles.counter}>
                    <strong>
                        {String(currentIndex + 1).padStart(2, '0')}

                        {' / '}

                        {String(queue.length).padStart(2, '0')}
                    </strong>

                    <span className={styles.muted}>
                        {nextScene
                            ? t('presenter.upNext', {
                                  name: nextScene.name,
                              })
                            : t('presenter.noNext')}
                    </span>
                </div>

                <Button
                    disabled={!canNavigate || !nextScene}
                    onClick={() => {
                        if (nextScene) {
                            onPublish(nextScene.id)
                        }
                    }}
                >
                    {currentIndex < 0 ? t('presenter.first') : t('presenter.next')}

                    <ChevronRight size={20} />
                </Button>
            </footer>
        </section>
    )
}
