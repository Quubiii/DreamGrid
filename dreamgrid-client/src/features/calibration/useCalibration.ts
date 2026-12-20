import { useQuery } from '@tanstack/react-query'

import { getCalibration } from '../../api/calibrationApi'

export function useCalibration() {
    return useQuery({
        queryKey: ['calibration'],

        queryFn: ({ signal }) => getCalibration(signal),

        refetchInterval: query => (query.state.data?.active ? 250 : 1000),

        refetchIntervalInBackground: true,

        staleTime: 0,

        retry: false,
    })
}
