import { useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'

import { Plus, Play, Pause, Square, Trash2 } from 'lucide-react'

import { getScenes } from '../../api/sceneApi'

import {
    createSession,
    changeSessionStatus,
    updateSessionQueue,
    deleteSession,
} from '../../api/sessionApi'

import { Button, Input } from '../../components/ui/Controls'

import { Alert, ProgressBar, StatusBadge } from '../../components/feedback/Feedback'

import { HudPanel } from '../../components/layout/HudPanel'

import { useApiErrorMessage } from '../../i18n/useApiErrorMessage'

import { useGameSessions } from './useGameSessions'
import { useCalibration } from '../calibration/useCalibration'

import { SessionSceneQueue } from './components/SessionSceneQueue'

import { isOpenSession } from '../../types/session'

import type { SessionStatusAction, SessionQueueInput } from '../../types/session'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './GameSessionsPage.module.css'

type SessionOperation =
    | {
          kind: 'create'
          name: string
      }
    | {
          kind: 'status'
          id: string
          action: SessionStatusAction
      }
    | {
          kind: 'queue'
          id: string
          input: SessionQueueInput
      }
    | {
          kind: 'delete'
          id: string
      }

export function GameSessionsPage() {
    const { t } = useTranslation('sessions')
    const { t: navigation } = useTranslation('navigation')
    const { t: common } = useTranslation('common')

    const queryClient = useQueryClient()

    const getErrorMessage = useApiErrorMessage()

    const sessionsQuery = useGameSessions()
    const calibration = useCalibration()

    const scenesQuery = useQuery({
        queryKey: ['scenes'],
        queryFn: ({ signal }) => getScenes(signal),
        retry: false,
    })

    const [name, setName] = useState('')
    const [selectedId, setSelectedId] = useState('')

    const sessions = sessionsQuery.data ?? []
    const scenes = scenesQuery.data ?? []

    const navigate = useNavigate()

    const activeSession = sessions.find(isOpenSession)

    const selectedSession =
        sessions.find(session => session.id === selectedId) ?? activeSession ?? sessions[0] ?? null

    const operation = useMutation({
        mutationFn: async (input: SessionOperation): Promise<string | undefined> => {
            switch (input.kind) {
                case 'create': {
                    const result = await createSession(input.name)

                    return result.id
                }

                case 'status':
                    await changeSessionStatus(input.id, input.action)

                    return undefined

                case 'queue':
                    await updateSessionQueue(input.id, input.input)

                    return undefined

                case 'delete':
                    await deleteSession(input.id)

                    return undefined
            }
        },

        retry: false,

        onSuccess: async (createdId, input) => {
            if (createdId) {
                setName('')
                setSelectedId(createdId)
            }

            await queryClient.invalidateQueries({
                queryKey: ['sessions'],
            })

            if (input.kind === 'status') {
                await queryClient.invalidateQueries({
                    queryKey: ['assets'],
                })

                if (input.action === 'start') {
                    navigate('/admin/live?focus=1')
                }
            }
        },
    })

    const busy = operation.isPending

    const locked = busy || sessionsQuery.isError || sessionsQuery.isPending

    const statusLocked = locked || calibration.isError || calibration.data?.active !== false

    function changeStatus(action: SessionStatusAction) {
        if (!selectedSession || statusLocked) {
            return
        }

        if (action === 'end' && !window.confirm(t('confirmEnd'))) {
            return
        }

        operation.mutate({
            kind: 'status',
            id: selectedSession.id,
            action,
        })
    }

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{t('title')}</h1>

                <p className={layout.pageDescription}>{t('description')}</p>
            </header>

            {activeSession && (
                <Alert tone="success" title={t('active')}>
                    {activeSession.name}
                </Alert>
            )}

            {sessionsQuery.isPending && <ProgressBar label={t('loading')} showValue={false} />}

            {sessionsQuery.isError && (
                <Alert tone="danger" title={t('failed')} announce>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            void sessionsQuery.refetch()
                        }}
                    >
                        {common('actions.retry')}
                    </Button>
                </Alert>
            )}

            {operation.isError && (
                <Alert tone="danger" title={t('failed')} announce>
                    {getErrorMessage(operation.error)}
                </Alert>
            )}

            <div className={styles.columns}>
                <HudPanel title={t('library')} accent="neutral">
                    <form
                        className={styles.createForm}
                        onSubmit={event => {
                            event.preventDefault()

                            if (!locked && name.trim()) {
                                operation.mutate({
                                    kind: 'create',
                                    name: name.trim(),
                                })
                            }
                        }}
                    >
                        <label className={styles.field}>
                            <span>{t('name')}</span>

                            <Input
                                value={name}
                                maxLength={120}
                                required
                                disabled={locked}
                                onChange={event => {
                                    setName(event.target.value)
                                }}
                            />
                        </label>

                        <Button type="submit" disabled={locked || !name.trim()}>
                            <Plus size={16} aria-hidden="true" />
                            {t('create')}
                        </Button>
                    </form>

                    <div className={styles.sessionList}>
                        {sessions.map(session => (
                            <button
                                type="button"
                                key={session.id}
                                className={styles.sessionCard}
                                aria-pressed={selectedSession?.id === session.id}
                                disabled={busy}
                                onClick={() => {
                                    operation.reset()
                                    setSelectedId(session.id)
                                }}
                            >
                                <strong>{session.name}</strong>

                                <StatusBadge
                                    tone={
                                        session.status === 'Running'
                                            ? 'success'
                                            : session.status === 'Paused'
                                              ? 'warning'
                                              : 'info'
                                    }
                                >
                                    {t(`status.${session.status}`)}
                                </StatusBadge>
                            </button>
                        ))}
                    </div>

                    {sessionsQuery.isSuccess && sessions.length === 0 && (
                        <p className={styles.hint}>{t('empty')}</p>
                    )}
                </HudPanel>

                <div className={styles.workspace}>
                    {selectedSession && (
                        <>
                            <HudPanel
                                title={selectedSession.name}
                                accent="primary"
                                animateIn={false}
                                actions={
                                    <StatusBadge tone="info">
                                        {t(`status.${selectedSession.status}`)}
                                    </StatusBadge>
                                }
                            >
                                <div className={styles.actions}>
                                    {selectedSession.status === 'Draft' && (
                                        <Button
                                            disabled={statusLocked || Boolean(activeSession)}
                                            onClick={() => {
                                                changeStatus('start')
                                            }}
                                        >
                                            <Play size={16} />
                                            {t('actions.start')}
                                        </Button>
                                    )}

                                    {selectedSession.status === 'Running' && (
                                        <Button
                                            variant="secondary"
                                            disabled={statusLocked}
                                            onClick={() => {
                                                changeStatus('pause')
                                            }}
                                        >
                                            <Pause size={16} />
                                            {t('actions.pause')}
                                        </Button>
                                    )}

                                    {selectedSession.status === 'Paused' && (
                                        <Button
                                            disabled={statusLocked}
                                            onClick={() => {
                                                changeStatus('resume')
                                            }}
                                        >
                                            <Play size={16} />
                                            {t('actions.resume')}
                                        </Button>
                                    )}

                                    {isOpenSession(selectedSession) && (
                                        <Button
                                            variant="danger"
                                            disabled={statusLocked}
                                            onClick={() => {
                                                changeStatus('end')
                                            }}
                                        >
                                            <Square size={16} />
                                            {t('actions.end')}
                                        </Button>
                                    )}

                                    {!isOpenSession(selectedSession) && (
                                        <Button
                                            variant="danger"
                                            disabled={locked}
                                            onClick={() => {
                                                if (window.confirm(t('confirmDelete'))) {
                                                    operation.mutate({
                                                        kind: 'delete',
                                                        id: selectedSession.id,
                                                    })
                                                }
                                            }}
                                        >
                                            <Trash2 size={16} />
                                            {t('actions.delete')}
                                        </Button>
                                    )}
                                </div>

                                {isOpenSession(selectedSession) && (
                                    <Link className={styles.liveLink} to="/admin/live?focus=1">
                                        {t('openLive')}
                                    </Link>
                                )}
                            </HudPanel>

                            {scenesQuery.isError ? (
                                <Alert tone="danger" title={t('failed')} announce>
                                    <Button
                                        onClick={() => {
                                            void scenesQuery.refetch()
                                        }}
                                    >
                                        {common('actions.retry')}
                                    </Button>
                                </Alert>
                            ) : (
                                <SessionSceneQueue
                                    key={selectedSession.id}
                                    session={selectedSession}
                                    scenes={scenes}
                                    disabled={locked || scenesQuery.isPending}
                                    onChange={input => {
                                        operation.mutate({
                                            kind: 'queue',
                                            id: selectedSession.id,
                                            input,
                                        })
                                    }}
                                />
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}
