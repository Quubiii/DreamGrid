import { useLayoutEffect } from 'react'
import type { ReactNode } from 'react'

import { useAppearanceStore } from '../stores/appearanceStore'

import type { AppearanceScope } from './appearancePreferences'

interface ThemeProviderProps {
    scope: AppearanceScope
    children: ReactNode
}

export function ThemeProvider({ scope, children }: ThemeProviderProps) {
    const preferences = useAppearanceStore(state => state[scope])

    const { theme, neonIntensity, animationsEnabled } = preferences

    useLayoutEffect(() => {
        const root = document.documentElement

        root.dataset.theme = theme

        const backgroundColor = getComputedStyle(root).getPropertyValue('--color-background').trim()

        const themeColor = document.querySelector('meta[name="theme-color"]')

        if (themeColor && backgroundColor) {
            themeColor.setAttribute('content', backgroundColor)
        }
    }, [theme])

    useLayoutEffect(() => {
        const root = document.documentElement

        root.style.setProperty('--effect-neon-intensity', String(neonIntensity / 100))

        root.dataset.neon = neonIntensity > 0 ? 'on' : 'off'
    }, [neonIntensity])

    useLayoutEffect(() => {
        document.documentElement.dataset.motion = animationsEnabled ? 'on' : 'off'
    }, [animationsEnabled])

    return <>{children}</>
}
