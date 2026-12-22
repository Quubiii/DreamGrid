import { useState } from 'react'

import { useTranslation } from 'react-i18next'

import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react'

import { Button, IconButton, Select } from '../../../components/ui/Controls'

import { HudPanel } from '../../../components/layout/HudPanel'

import type { Scene } from '../../../types/scene'

import type { GameSession, SessionQueueInput } from '../../../types/session'

import styles from '../GameSessionsPage.module.css'

interface SessionSceneQueueProps {
    session: GameSession
    scenes: Scene[]
    disabled: boolean
    onChange: (input: SessionQueueInput) => void
}

export function SessionSceneQueue({ session, scenes, disabled, onChange }: SessionSceneQueueProps) {
    const { t } = useTranslation('sessions')

    const [selectedId, setSelectedId] = useState('')

    const locked = disabled || session.status === 'Ended'

    const availableScenes = scenes.filter(scene => !session.sceneIds.includes(scene.id))

    const selectedScene = availableScenes.find(scene => scene.id === selectedId)

    return (
        <HudPanel
            title={t('queue.title')}
            subtitle={t('queue.description')}
            accent="secondary"
            animateIn={false}
        >
            {session.status !== 'Ended' && (
                <div className={styles.toolbar}>
                    <Select
                        aria-label={t('queue.select')}
                        value={selectedScene?.id ?? ''}
                        disabled={locked}
                        onChange={event => {
                            setSelectedId(event.target.value)
                        }}
                    >
                        <option value="">{t('queue.select')}</option>

                        {availableScenes.map(scene => (
                            <option key={scene.id} value={scene.id}>
                                {scene.name}
                            </option>
                        ))}
                    </Select>

                    <Button
                        disabled={locked || !selectedScene}
                        onClick={() => {
                            if (!selectedScene) {
                                return
                            }

                            onChange({
                                sceneId: selectedScene.id,
                                action: 'add',
                            })

                            setSelectedId('')
                        }}
                    >
                        <Plus size={16} aria-hidden="true" />
                        {t('queue.add')}
                    </Button>
                </div>
            )}

            {session.sceneIds.length === 0 ? (
                <p className={styles.hint}>{t('queue.empty')}</p>
            ) : (
                <ol className={styles.queue}>
                    {session.sceneIds.map((id, index) => {
                        const scene = scenes.find(item => item.id === id)

                        return (
                            <li key={id} className={styles.queueItem}>
                                <span className={styles.index}>
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <strong className={styles.sceneName}>{scene?.name ?? id}</strong>

                                {session.status !== 'Ended' && (
                                    <div className={styles.actions}>
                                        <IconButton
                                            label={t('queue.up')}
                                            disabled={locked || index === 0}
                                            onClick={() => {
                                                onChange({
                                                    sceneId: id,
                                                    action: 'up',
                                                })
                                            }}
                                        >
                                            <ArrowUp size={16} />
                                        </IconButton>

                                        <IconButton
                                            label={t('queue.down')}
                                            disabled={
                                                locked || index === session.sceneIds.length - 1
                                            }
                                            onClick={() => {
                                                onChange({
                                                    sceneId: id,
                                                    action: 'down',
                                                })
                                            }}
                                        >
                                            <ArrowDown size={16} />
                                        </IconButton>

                                        <IconButton
                                            variant="danger"
                                            label={t('queue.remove')}
                                            disabled={locked}
                                            onClick={() => {
                                                if (window.confirm(t('queue.confirmRemove'))) {
                                                    onChange({
                                                        sceneId: id,
                                                        action: 'remove',
                                                    })
                                                }
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </IconButton>
                                    </div>
                                )}
                            </li>
                        )
                    })}
                </ol>
            )}

            <p className={styles.hint}>{t('queue.fogHint')}</p>
        </HudPanel>
    )
}
