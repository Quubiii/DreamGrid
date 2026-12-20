import { useEffect, useState } from 'react'

import { subscribeToPresentation } from '../../../api/presentationConnection'

import type { PresentationConnectionStatus, PresentationState } from '../../../types/presentation'

export function usePresentation() {
    const [state, setState] = useState<PresentationState | null>(null)

    const [connectionStatus, setConnectionStatus] =
        useState<PresentationConnectionStatus>('connecting')

    useEffect(() => {
        return subscribeToPresentation({
            onState: setState,
            onStatus: setConnectionStatus,
        })
    }, [])

    return {
        state,
        connectionStatus,
        isConnected: connectionStatus === 'connected',
        isLoading: state === null,
    }
}
