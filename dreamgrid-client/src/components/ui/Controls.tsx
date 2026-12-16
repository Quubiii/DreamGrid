import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react'

import frame from './Frame.module.css'
import styles from './Controls.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
    variant?: ButtonVariant
    size?: ButtonSize
}

export function Button({
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            className={[frame.frame, styles.button, styles[variant], styles[size], className]
                .filter(Boolean)
                .join(' ')}
        >
            <span className={frame.decoration} aria-hidden="true" />

            {children}
        </button>
    )
}

interface IconButtonProps extends Omit<ButtonProps, 'children'> {
    label: string
    children: ReactNode
}

export function IconButton({
    label,
    children,
    className = '',
    variant = 'secondary',
    ...props
}: IconButtonProps) {
    return (
        <Button
            {...props}
            variant={variant}
            className={`${styles.iconButton} ${className}`}
            aria-label={label}
            title={label}
        >
            {children}
        </Button>
    )
}

type InputProps = ComponentPropsWithoutRef<'input'>

export function Input({ className = '', ...props }: InputProps) {
    return <input {...props} className={`${styles.input} ${className}`} />
}

type SelectProps = ComponentPropsWithoutRef<'select'>

export function Select({ className = '', children, ...props }: SelectProps) {
    const isList = props.multiple || (props.size ?? 1) > 1

    const select = (
        <select {...props} className={`${styles.select} ${className}`}>
            {children}
        </select>
    )

    if (isList) {
        return select
    }

    return (
        <span className={styles.selectShell}>
            {select}

            <span className={styles.selectArrow} aria-hidden="true" />
        </span>
    )
}

interface SliderProps extends Omit<
    ComponentPropsWithoutRef<'input'>,
    'type' | 'value' | 'defaultValue' | 'min' | 'max'
> {
    value: number
    min?: number
    max?: number
}

export function Slider({
    value,
    min = 0,
    max = 100,
    className = '',
    style,
    ...props
}: SliderProps) {
    const percentage =
        max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0

    const sliderStyle = {
        ...style,
        '--range-progress': `${percentage}%`,
    } as CSSProperties

    return (
        <input
            {...props}
            type="range"
            min={min}
            max={max}
            value={value}
            style={sliderStyle}
            className={`${styles.slider} ${className}`}
        />
    )
}

interface CheckboxProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'children'> {
    children: ReactNode
    variant?: 'checkbox' | 'switch'
}

export function Checkbox({
    children,
    className = '',
    variant = 'checkbox',
    ...props
}: CheckboxProps) {
    const isSwitch = variant === 'switch'

    return (
        <label
            className={[styles.checkboxField, isSwitch ? styles.switchField : '']
                .filter(Boolean)
                .join(' ')}
        >
            <input
                {...props}
                type="checkbox"
                role={isSwitch ? 'switch' : undefined}
                className={`${styles.checkbox} ${className}`}
            />

            <span className={styles.checkboxIndicator} aria-hidden="true" />

            <span className={styles.checkboxLabel}>{children}</span>
        </label>
    )
}
