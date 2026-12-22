import { useQuery } from '@tanstack/react-query'

import { getSessions } from '../../api/sessionApi'

export function useGameSessions() {
    return useQuery({
        queryKey: ['sessions'],
        queryFn: ({ signal }) => getSessions(signal),
        staleTime: 0,
        refetchInterval: 5000,
        retry: false,
    })
}
