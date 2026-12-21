import { useCallback, useEffect, useState } from 'react'

import { useTranslation } from 'react-i18next'

import { SceneRenderer } from '../../scenes/rendering/SceneRenderer'

import { DisplayFeedbackReporter } from './DisplayFeedbackReporter'

import { resolveFog } from '../../scenes/rendering/fogGeometry'

import type { PublishedScene, DisplayRenderStatus } from '../../../types/presentation'

import styles from './LiveSceneDisplay.module.css'

const IMAGE_RETRY_DELAY = 3_000

interface LiveSceneDisplayProps {
    scene: PublishedScene | null
    blackout: boolean
    embedded?: boolean
    revision?: number
}

interface SceneEntry {
    key: string
    scene: PublishedScene
    revision: number | null
}

interface SceneLayerProps {
    entry: SceneEntry
    visible: boolean
    onReady: (entry: SceneEntry) => void
    onFailure: (entry: SceneEntry) => void
}

function createEntry(scene: PublishedScene, revision: number | null): SceneEntry {
    return {
        key: JSON.stringify(scene),
        scene,
        revision,
    }
}

function SceneLayer({ entry, visible, onReady, onFailure }: SceneLayerProps) {
    const { t } = useTranslation('system')

    const [failed, setFailed] = useState(false)
    const [attempt, setAttempt] = useState(0)

    const { scene } = entry

    useEffect(() => {
        if (!scene.asset && !visible) {
            onReady(entry)
        }
    }, [scene.asset, visible, entry, onReady])

    useEffect(() => {
        if (!failed || visible) {
            return
        }

        const timeout = window.setTimeout(() => {
            setFailed(false)
            setAttempt(previous => previous + 1)
        }, IMAGE_RETRY_DELAY)

        return () => window.clearTimeout(timeout)
    }, [failed, visible])

    function handleImageLoad() {
        setFailed(false)

        if (!visible) {
            onReady(entry)
        }
    }

    function handleImageError() {
        if (!visible) {
            setFailed(true)
            onFailure(entry)
        }
    }

    return (
        <div className={styles.layer} data-visible={visible} aria-hidden={!visible}>
            <SceneRenderer
                key={attempt}
                asset={scene.asset}
                configuration={scene.configuration}
                audience="players"
                label={t('display.scene')}
                onImageLoad={handleImageLoad}
                onImageError={handleImageError}
            />
        </div>
    )
}

export function LiveSceneDisplay({
    scene,
    blackout,
    embedded = false,
    revision,
}: LiveSceneDisplayProps) {
    const { t } = useTranslation('system')

    const [readyScene, setReadyScene] = useState<SceneEntry | null>(null)

    const [failedSceneKey, setFailedSceneKey] = useState<string | null>(null)

    const requestedScene = scene ? createEntry(scene, revision ?? null) : null

    const confirmScene = useCallback((entry: SceneEntry) => {
        setReadyScene(previous => (previous?.key === entry.key ? previous : entry))

        setFailedSceneKey(previous => (previous === entry.key ? null : previous))
    }, [])

    const confirmFailure = useCallback((entry: SceneEntry) => {
        setFailedSceneKey(entry.key)
    }, [])

    const layers: SceneEntry[] = []

    if (readyScene) {
        layers.push(readyScene)
    }

    if (requestedScene && requestedScene.key !== readyScene?.key) {
        layers.push(requestedScene)
    }

    const requestedSceneReady = requestedScene !== null && readyScene?.key === requestedScene.key

    const waitingForFogScene =
        requestedScene !== null &&
        resolveFog(requestedScene.scene.configuration.fogOfWar).mode !== 'Disabled' &&
        !requestedSceneReady

    const requestedSceneFailed = requestedScene !== null && failedSceneKey === requestedScene.key

    let renderStatus: DisplayRenderStatus = 'Loading'

    if (blackout || requestedSceneReady) {
        renderStatus = 'Ready'
    } else if (requestedSceneFailed) {
        renderStatus = 'Error'
    }

    const renderedRevision =
        renderStatus === 'Ready' ? (revision ?? null) : (readyScene?.revision ?? null)

    const Container = embedded ? 'div' : 'main'

    return (
        <Container
            className={[styles.screen, embedded ? styles.embedded : ''].join(' ')}
            role={embedded ? 'region' : undefined}
            aria-label={blackout ? t('display.blackout') : t('display.title')}
        >
            <div
                className={styles.presentation}
                data-waiting-for-fog={waitingForFogScene}
                aria-hidden={blackout || waitingForFogScene}
            >
                {layers.map(entry => (
                    <SceneLayer
                        key={entry.key}
                        entry={entry}
                        visible={entry.key === readyScene?.key}
                        onReady={confirmScene}
                        onFailure={confirmFailure}
                    />
                ))}
            </div>

            {blackout && <div className={styles.blackout} aria-hidden="true" />}

            {!embedded && revision !== undefined && (
                <DisplayFeedbackReporter
                    revision={revision}
                    renderedRevision={renderedRevision}
                    status={renderStatus}
                />
            )}
        </Container>
    )
}
