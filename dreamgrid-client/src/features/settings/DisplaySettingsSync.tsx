import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'

import { deviceSettingsQueryKey, getDeviceSettings } from '../../api/deviceApi'

import { useAppearanceStore } from '../../stores/appearanceStore'
import { changeLanguage } from '../../i18n'

export function DisplaySettingsSync() {
    const { data } = useQuery({
        queryKey: deviceSettingsQueryKey,

        queryFn: ({ signal }) =>
            getDeviceSettings(AbortSignal.any([signal, AbortSignal.timeout(3000)])),

        staleTime: 0,
        retry: false,

        refetchInterval: 2000,
        refetchIntervalInBackground: true,

        refetchOnMount: 'always',
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,

        networkMode: 'always',
    })

    useEffect(() => {
        if (!data) {
            return
        }

        useAppearanceStore.getState().updatePreferences('display', {
            theme: data.theme,
            neonIntensity: data.neonIntensity,
            animationsEnabled: data.animationsEnabled,
        })

        void changeLanguage('display', data.language)
    }, [data])

    return null
}
