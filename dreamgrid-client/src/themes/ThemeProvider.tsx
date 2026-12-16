import { useLayoutEffect } from 'react'
import type { ReactNode } from 'react'

import { useAppearanceStore } from
        '../stores/appearanceStore'

import type { AppearanceScope } from
        './appearancePreferences'

interface ThemeProviderProps {
    scope: AppearanceScope
    children: ReactNode
}

export function ThemeProvider({
                                  scope,
                                  children,
                              }: ThemeProviderProps) {
    const preferences = useAppearanceStore(
        state => state[scope],
    )

    useLayoutEffect(() => {
        const root = document.documentElement

        root.dataset.theme = preferences.theme

        root.dataset.motion =
            preferences.animationsEnabled
                ? 'on'
                : 'off'

        root.style.setProperty(
            '--effect-neon-intensity',
            String(preferences.neonIntensity / 100),
        )

        const backgroundColor =
            getComputedStyle(root)
                .getPropertyValue('--color-background')
                .trim()

        const themeColor = document.querySelector(
            'meta[name="theme-color"]',
        )

        if (themeColor && backgroundColor) {
            themeColor.setAttribute(
                'content',
                backgroundColor,
            )
        }
    }, [
        scope,
        preferences.theme,
        preferences.neonIntensity,
        preferences.animationsEnabled,
    ])

    return <>{children}</>
}