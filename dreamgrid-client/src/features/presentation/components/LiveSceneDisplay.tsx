import { useCallback, useEffect, useState } from 'react'

import { useTranslation } from 'react-i18next'

import { SceneRenderer } from '../../scenes/rendering/SceneRenderer'

import type { PublishedScene } from '../../../types/presentation'

import styles from './LiveSceneDisplay.module.css'

const IMAGE_RETRY_DELAY = 3_000

interface LiveSceneDisplayProps {
    scene: PublishedScene | null
    blackout: boolean
    embedded?: boolean
}

interface SceneEntry {
    key: string
    scene: PublishedScene
}

interface SceneLayerProps {
    entry: SceneEntry
    visible: boolean
    onReady: (entry: SceneEntry) => void
}

function createEntry(scene: PublishedScene): SceneEntry {
    return {
        key: JSON.stringify(scene),
        scene,
    }
}

function SceneLayer({ entry, visible, onReady }: SceneLayerProps) {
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
        }
    }

    return (
        <div className={styles.layer} data-visible={visible} aria-hidden={!visible}>
            <SceneRenderer
                key={attempt}
                asset={scene.asset}
                configuration={scene.configuration}
                label={t('display.scene')}
                onImageLoad={handleImageLoad}
                onImageError={handleImageError}
            />
        </div>
    )
}

export function LiveSceneDisplay({ scene, blackout, embedded = false }: LiveSceneDisplayProps) {
    const { t } = useTranslation('system')

    const [readyScene, setReadyScene] = useState<SceneEntry | null>(null)

    const requestedScene = scene ? createEntry(scene) : null

    const confirmScene = useCallback((entry: SceneEntry) => {
        setReadyScene(previous => (previous?.key === entry.key ? previous : entry))
    }, [])

    const layers: SceneEntry[] = []

    if (readyScene) {
        layers.push(readyScene)
    }

    if (requestedScene && requestedScene.key !== readyScene?.key) {
        layers.push(requestedScene)
    }

    const Container = embedded ? 'div' : 'main'

    return (
        <Container
            className={[styles.screen, embedded ? styles.embedded : ''].join(' ')}
            role={embedded ? 'region' : undefined}
            aria-label={blackout ? t('display.blackout') : t('display.title')}
        >
            <div className={styles.presentation} aria-hidden={blackout}>
                {layers.map(entry => (
                    <SceneLayer
                        key={entry.key}
                        entry={entry}
                        visible={entry.key === readyScene?.key}
                        onReady={confirmScene}
                    />
                ))}
            </div>

            {blackout && <div className={styles.blackout} aria-hidden="true" />}
        </Container>
    )
}
