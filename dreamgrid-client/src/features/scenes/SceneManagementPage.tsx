import { useLayoutEffect, useRef, useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { Plus, Layers, RefreshCw } from 'lucide-react'

import { getScenes, deleteScene, duplicateScene } from '../../api/sceneApi'

import { Button, Input } from '../../components/ui/Controls'

import { Alert, ProgressBar } from '../../components/feedback/Feedback'

import { HudPanel } from '../../components/layout/HudPanel'

import type { Scene } from '../../types/scene'

import { SceneEditor } from './components/SceneEditor'
import { SceneCard } from './components/SceneCard'

import { SceneVisualEditor } from './components/SceneVisualEditor'

import { useApiErrorMessage } from '../../i18n/useApiErrorMessage'

import type { SceneCardAction } from './components/SceneCard'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './SceneManagementPage.module.css'

type ScenePanel =
    | { kind: 'create' }
    | {
          kind: SceneCardAction
          scene: Scene
      }

type SceneOperation =
    | {
          kind: 'delete'
          id: string
      }
    | {
          kind: 'duplicate'
          id: string
          name: string
      }

type Notice = 'saved' | 'deleted' | 'duplicated'

export function SceneManagementPage() {
    const { t } = useTranslation('scenes')
    const { t: common } = useTranslation('common')
    const { t: navigation } = useTranslation('navigation')

    const queryClient = useQueryClient()

    const [search, setSearch] = useState('')

    const [panel, setPanel] = useState<ScenePanel | null>(null)

    const [duplicateName, setDuplicateName] = useState('')

    const [notice, setNotice] = useState<Notice | null>(null)

    const panelRef = useRef<HTMLDivElement>(null)

    const toolbarRef = useRef<HTMLDivElement>(null)

    const getErrorMessage = useApiErrorMessage()

    const originRef = useRef<{
        element: HTMLButtonElement
        top: number
    } | null>(null)

    const scenesQuery = useQuery({
        queryKey: ['scenes'],

        queryFn: ({ signal }) => getScenes(signal),

        staleTime: 15_000,
        retry: false,
    })

    const scenes = (scenesQuery.data ?? []).filter(scene =>
        scene.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
    )

    const operation = useMutation({
        mutationFn: async (input: SceneOperation) => {
            if (input.kind === 'delete') {
                await deleteScene(input.id)
            } else {
                await duplicateScene(input.id, {
                    name: input.name,
                })
            }

            return input.kind
        },

        retry: false,

        onSuccess: async kind => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['scenes'],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['assets'],
                }),
            ])

            setPanel(null)

            setNotice(kind === 'delete' ? 'deleted' : 'duplicated')
        },
    })

    useLayoutEffect(() => {
        if (panel && panelRef.current) {
            panelRef.current.focus({
                preventScroll: true,
            })

            panelRef.current.scrollIntoView({
                behavior: 'instant',
                block: 'start',
            })

            return
        }

        const origin = originRef.current

        originRef.current = null

        if (!origin) {
            return
        }

        if (!origin.element.isConnected) {
            toolbarRef.current?.focus({
                preventScroll: true,
            })

            return
        }

        const workspace = document.getElementById('gm-workspace')

        const delta = origin.element.getBoundingClientRect().top - origin.top

        const workspaceScrollable =
            workspace && ['auto', 'scroll'].includes(window.getComputedStyle(workspace).overflowY)

        if (workspaceScrollable && workspace) {
            workspace.scrollBy({
                top: delta,
                behavior: 'instant',
            })
        } else {
            window.scrollBy({
                top: delta,
                behavior: 'instant',
            })
        }

        origin.element.focus({
            preventScroll: true,
        })
    }, [panel])

    const locked = panel !== null || operation.isPending

    function openPanel(nextPanel: ScenePanel, trigger: HTMLButtonElement) {
        originRef.current = {
            element: trigger,
            top: trigger.getBoundingClientRect().top,
        }

        operation.reset()
        setNotice(null)

        if (nextPanel.kind === 'duplicate') {
            const suffix = ` (${t('copySuffix')})`

            setDuplicateName(nextPanel.scene.name.slice(0, 120 - suffix.length) + suffix)
        }

        setPanel(nextPanel)
    }

    function closePanel() {
        setPanel(null)
    }

    function confirmOperation() {
        if (!panel || operation.isPending) {
            return
        }

        if (panel.kind === 'delete') {
            operation.mutate({
                kind: 'delete',
                id: panel.scene.id,
            })
        }

        if (
            panel.kind === 'duplicate' &&
            duplicateName.trim() &&
            duplicateName.trim().length <= 120
        ) {
            operation.mutate({
                kind: 'duplicate',
                id: panel.scene.id,
                name: duplicateName.trim(),
            })
        }
    }

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{t('title')}</h1>

                <p className={layout.pageDescription}>{t('description')}</p>
            </header>

            <div ref={toolbarRef} tabIndex={-1} className={styles.toolbar}>
                <Input
                    type="search"
                    aria-label={t('search')}
                    placeholder={t('search')}
                    value={search}
                    maxLength={120}
                    disabled={locked}
                    onChange={event => {
                        setSearch(event.target.value)
                    }}
                />

                <Button
                    variant="ghost"
                    disabled={locked || scenesQuery.isFetching}
                    onClick={() => {
                        void scenesQuery.refetch()
                    }}
                >
                    <RefreshCw size={18} aria-hidden="true" />

                    {t('refresh')}
                </Button>

                <Button
                    disabled={locked}
                    onClick={event => {
                        openPanel({ kind: 'create' }, event.currentTarget)
                    }}
                >
                    <Plus size={18} aria-hidden="true" />

                    {t('create')}
                </Button>
            </div>

            {notice && <Alert tone="success" title={t(notice)} announce />}

            {panel && (
                <div ref={panelRef} className={styles.panelAnchor} tabIndex={-1}>
                    {panel.kind === 'create' || panel.kind === 'edit' ? (
                        <SceneEditor
                            key={panel.kind === 'edit' ? panel.scene.id : 'create'}
                            scene={panel.kind === 'edit' ? panel.scene : undefined}
                            onCancel={closePanel}
                            onSaved={() => {
                                closePanel()
                                setNotice('saved')
                            }}
                        />
                    ) : panel.kind === 'configure' ? (
                        <SceneVisualEditor
                            key={panel.scene.id}
                            scene={panel.scene}
                            onClose={closePanel}
                        />
                    ) : (
                        <HudPanel
                            title={panel.kind === 'delete' ? t('deleteTitle') : t('duplicate')}
                            accent={panel.kind === 'delete' ? 'neutral' : 'secondary'}
                            animateIn={false}
                        >
                            {panel.kind === 'delete' ? (
                                <Alert tone="warning" title={t('deleteTitle')}>
                                    {t('deleteWarning', {
                                        name: panel.scene.name,
                                    })}
                                </Alert>
                            ) : (
                                <label className={styles.field}>
                                    <span>{t('name')}</span>

                                    <Input
                                        value={duplicateName}
                                        maxLength={120}
                                        disabled={operation.isPending}
                                        onChange={event => {
                                            setDuplicateName(event.target.value)
                                        }}
                                    />
                                </label>
                            )}

                            {operation.isError && (
                                <Alert tone="danger" title={t('operationFailed')} announce>
                                    {getErrorMessage(operation.error)}
                                </Alert>
                            )}

                            {operation.isPending && (
                                <ProgressBar label={t('saving')} showValue={false} />
                            )}

                            <div className={styles.formActions}>
                                <Button
                                    variant="ghost"
                                    disabled={operation.isPending}
                                    onClick={closePanel}
                                >
                                    {common('actions.cancel')}
                                </Button>

                                <Button
                                    variant={panel.kind === 'delete' ? 'danger' : 'primary'}
                                    disabled={
                                        operation.isPending ||
                                        (panel.kind === 'duplicate' && !duplicateName.trim())
                                    }
                                    onClick={confirmOperation}
                                >
                                    {common('actions.confirm')}
                                </Button>
                            </div>
                        </HudPanel>
                    )}
                </div>
            )}

            {scenesQuery.isPending && <ProgressBar label={t('loading')} showValue={false} />}

            {scenesQuery.isError && (
                <Alert tone="danger" title={t('failed')} announce>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            void scenesQuery.refetch()
                        }}
                    >
                        {common('actions.retry')}
                    </Button>
                </Alert>
            )}

            {scenesQuery.isSuccess &&
                (scenes.length === 0 ? (
                    <div className={styles.empty}>
                        <Layers size={48} aria-hidden="true" />

                        <p>{t('empty')}</p>
                    </div>
                ) : (
                    <div className={styles.gallery}>
                        {scenes.map(scene => (
                            <SceneCard
                                key={scene.id}
                                scene={scene}
                                disabled={locked}
                                onAction={(action, trigger) => {
                                    openPanel(
                                        {
                                            kind: action,
                                            scene,
                                        },
                                        trigger,
                                    )
                                }}
                            />
                        ))}
                    </div>
                ))}
        </section>
    )
}
