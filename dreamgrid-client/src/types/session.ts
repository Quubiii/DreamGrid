export type GameSessionStatus = 'Draft' | 'Running' | 'Paused' | 'Ended'

export type SessionStatusAction = 'start' | 'pause' | 'resume' | 'end'

export type SessionQueueAction = 'add' | 'remove' | 'up' | 'down'

export interface GameSession {
    id: string
    name: string
    status: GameSessionStatus
    createdAt: string
    sceneIds: string[]
}

export interface SessionQueueInput {
    sceneId: string
    action: SessionQueueAction
}

export function isOpenSession(session: GameSession): boolean {
    return session.status === 'Running' || session.status === 'Paused'
}
