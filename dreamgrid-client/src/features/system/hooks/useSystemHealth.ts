import { useQuery } from '@tanstack/react-query'

import { getHealth } from '../../../api/healthApi'

export function useSystemHealth() {
    return useQuery({
        queryKey: ['health'],
        queryFn: ({ signal }) => getHealth(signal),

        staleTime: 0,

        retry: false,

        refetchInterval: 5_000,
        refetchIntervalInBackground: true,

        refetchOnMount: 'always',
        refetchOnReconnect: true,

        networkMode: 'always',
    })
}
