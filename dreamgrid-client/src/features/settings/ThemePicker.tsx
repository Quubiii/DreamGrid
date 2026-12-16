import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import { supportedThemes } from '../../themes/appearancePreferences'

import type { ThemeId } from '../../themes/appearancePreferences'

import styles from './ThemePicker.module.css'

interface ThemePickerProps {
    value: ThemeId
    onChange: (theme: ThemeId) => void
}

export function ThemePicker({ value, onChange }: ThemePickerProps) {
    const { t } = useTranslation('system')

    const groupId = useId()
    const descriptionId = useId()

    return (
        <fieldset className={styles.picker} aria-describedby={descriptionId}>
            <legend className={styles.legend}>{t('appearance.theme')}</legend>

            <div className={styles.grid}>
                {supportedThemes.map(theme => (
                    <label key={theme} className={styles.option}>
                        <input
                            type="radio"
                            name={groupId}
                            value={theme}
                            checked={value === theme}
                            onChange={() => onChange(theme)}
                            className={styles.radio}
                        />

                        <span className={styles.tile}>
                            <span className={styles.preview} data-theme={theme} aria-hidden="true">
                                <span className={styles.previewLogo}>
                                    DG<span>//</span>
                                </span>

                                <span className={styles.swatches}>
                                    <span className={styles.primarySwatch} />
                                    <span className={styles.secondarySwatch} />
                                    <span className={styles.tertiarySwatch} />
                                </span>
                            </span>

                            <span className={styles.name}>{theme.toUpperCase()}</span>

                            <span className={styles.selectedMark} aria-hidden="true">
                                ✓
                            </span>
                        </span>
                    </label>
                ))}
            </div>

            <p id={descriptionId} className={styles.description}>
                {t(`appearance.themeDescription.${value}`)}
            </p>
        </fieldset>
    )
}
