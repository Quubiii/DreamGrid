import { useTranslation } from 'react-i18next'

import { Layers, Pencil, Copy, Trash2, SlidersHorizontal } from 'lucide-react'

import { getAssetThumbnailUrl } from '../../../api/assetApi'

import { Button } from '../../../components/ui/Controls'

import type { Scene } from '../../../types/scene'

import styles from '../SceneManagementPage.module.css'

export type SceneCardAction = 'edit' | 'duplicate' | 'delete' | 'configure'

interface SceneCardProps {
    scene: Scene
    disabled?: boolean
    onAction: (action: SceneCardAction, trigger: HTMLButtonElement) => void
}

export function SceneCard({ scene, disabled = false, onAction }: SceneCardProps) {
    const { t } = useTranslation('scenes')
    const { t: common } = useTranslation('common')

    return (
        <article className={styles.card}>
            <div className={styles.thumbnail}>
                {scene.assetId ? (
                    <img
                        src={getAssetThumbnailUrl(scene.assetId)}
                        alt={scene.name}
                        loading="lazy"
                        decoding="async"
                    />
                ) : (
                    <div className={styles.noAsset}>
                        <Layers size={40} aria-hidden="true" />

                        <span>{t('noAsset')}</span>
                    </div>
                )}
            </div>

            <div className={styles.cardBody}>
                <span className={styles.mode}>{t(`modes.${scene.presentationMode}`)}</span>

                <h2 className={styles.sceneName} title={scene.name}>
                    {scene.name}
                </h2>
                <Button
                    variant="primary"
                    disabled={disabled}
                    onClick={event => {
                        onAction('configure', event.currentTarget)
                    }}
                >
                    <SlidersHorizontal size={18} aria-hidden="true" />

                    {t('visual.configure')}
                </Button>
                <div className={styles.cardActions}>
                    <Button
                        variant="secondary"
                        size="sm"
                        disabled={disabled}
                        onClick={event => {
                            onAction('edit', event.currentTarget)
                        }}
                    >
                        <Pencil size={16} aria-hidden="true" />

                        {common('actions.edit')}
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={event => {
                            onAction('duplicate', event.currentTarget)
                        }}
                    >
                        <Copy size={16} aria-hidden="true" />

                        {t('duplicate')}
                    </Button>

                    <Button
                        variant="danger"
                        size="sm"
                        disabled={disabled}
                        onClick={event => {
                            onAction('delete', event.currentTarget)
                        }}
                    >
                        <Trash2 size={16} aria-hidden="true" />

                        {common('actions.delete')}
                    </Button>
                </div>
            </div>
        </article>
    )
}
