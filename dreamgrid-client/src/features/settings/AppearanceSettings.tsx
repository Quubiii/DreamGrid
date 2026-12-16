import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import { useAppearanceStore } from
        '../../stores/appearanceStore'

import {
    isSupportedTheme,
    supportedThemes,
} from '../../themes/appearancePreferences'

import type { AppearanceScope } from
        '../../themes/appearancePreferences'

import styles from './AppearanceSettings.module.css'

interface AppearanceControlsProps {
    scope: AppearanceScope
}

function AppearanceControls({
                                scope,
                            }: AppearanceControlsProps) {
    const { t } = useTranslation('system')

    const themeId = useId()
    const intensityId = useId()
    const descriptionId = useId()

    const preferences = useAppearanceStore(
        state => state[scope],
    )

    const setTheme = useAppearanceStore(
        state => state.setTheme,
    )

    const setNeonIntensity = useAppearanceStore(
        state => state.setNeonIntensity,
    )

    const setAnimationsEnabled = useAppearanceStore(
        state => state.setAnimationsEnabled,
    )

    const resetPreferences = useAppearanceStore(
        state => state.resetPreferences,
    )

    const isCyberpunk =
        preferences.theme !== 'cloud'

    const effectiveIntensity = isCyberpunk
        ? preferences.neonIntensity
        : 0

    return (
        <fieldset className={styles.group}>
            <legend className={styles.legend}>
                {scope === 'admin'
                    ? t('appearance.admin')
                    : t('appearance.display')}
            </legend>

            <div className={styles.field}>
                <label htmlFor={themeId}>
                    {t('appearance.theme')}
                </label>

                <select
                    id={themeId}
                    className={styles.select}
                    value={preferences.theme}
                    aria-describedby={descriptionId}
                    onChange={event => {
                        const value =
                            event.currentTarget.value

                        if (isSupportedTheme(value)) {
                            setTheme(scope, value)
                        }
                    }}
                >
                    {supportedThemes.map(theme => (
                        <option
                            key={theme}
                            value={theme}
                        >
                            {theme.toUpperCase()}
                        </option>
                    ))}
                </select>

                <p
                    id={descriptionId}
                    className={styles.description}
                >
                    {t(
                        `appearance.themeDescription.${preferences.theme}`,
                    )}
                </p>
            </div>

            <div className={styles.field}>
                <div className={styles.rangeHeader}>
                    <label htmlFor={intensityId}>
                        {t('appearance.neonIntensity')}
                    </label>

                    <output
                        htmlFor={intensityId}
                        className={styles.value}
                    >
                        {effectiveIntensity}%
                    </output>
                </div>

                <input
                    id={intensityId}
                    className={styles.range}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={effectiveIntensity}
                    disabled={!isCyberpunk}
                    onChange={event => {
                        setNeonIntensity(
                            scope,
                            event.currentTarget.valueAsNumber,
                        )
                    }}
                />

                {!isCyberpunk && (
                    <p className={styles.description}>
                        {t('appearance.cloudNotice')}
                    </p>
                )}
            </div>

            <label className={styles.checkboxField}>
                <input
                    type="checkbox"
                    checked={preferences.animationsEnabled}
                    onChange={event => {
                        setAnimationsEnabled(
                            scope,
                            event.currentTarget.checked,
                        )
                    }}
                />

                <span>
                    {t('appearance.animations')}
                </span>
            </label>

            <button
                type="button"
                className={styles.resetButton}
                onClick={() => resetPreferences(scope)}
            >
                {t('appearance.reset')}
            </button>
        </fieldset>
    )
}

export function AppearanceSettings() {
    const { t } = useTranslation('system')

    const resetAll = useAppearanceStore(
        state => state.resetAll,
    )

    return (
        <section>
            <h2>{t('appearance.title')}</h2>

            <div className={styles.content}>
                <AppearanceControls scope="admin" />

                <AppearanceControls scope="display" />

                <button
                    type="button"
                    className={styles.resetButton}
                    onClick={resetAll}
                >
                    {t('appearance.resetAll')}
                </button>
            </div>
        </section>
    )
}