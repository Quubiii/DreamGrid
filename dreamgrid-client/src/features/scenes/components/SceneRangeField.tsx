import { Slider } from '../../../components/ui/Controls'

import styles from './SceneVisualEditor.module.css'

interface SceneRangeFieldProps {
    label: string
    displayValue: string

    value: number
    min: number
    max: number
    step: number

    disabled?: boolean

    onChange: (value: number) => void
}

export function SceneRangeField({
    label,
    displayValue,
    value,
    min,
    max,
    step,
    disabled = false,
    onChange,
}: SceneRangeFieldProps) {
    return (
        <label className={styles.rangeField}>
            <span className={styles.rangeHeading}>
                <span>{label}</span>

                <output>{displayValue}</output>
            </span>

            <Slider
                value={value}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                aria-label={label}
                aria-valuetext={displayValue}
                onChange={event => {
                    onChange(Number(event.target.value))
                }}
            />
        </label>
    )
}
