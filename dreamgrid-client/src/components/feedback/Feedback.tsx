import type { CSSProperties, ReactNode } from 'react'

import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react'

import styles from './Feedback.module.css'

type FeedbackTone = 'success' | 'warning' | 'danger' | 'info'

const feedbackIcons = {
    success: CheckCircle,
    warning: AlertTriangle,
    danger: XCircle,
    info: Info,
}

interface StatusBadgeProps {
    tone: FeedbackTone
    children: ReactNode
}

export function StatusBadge({ tone, children }: StatusBadgeProps) {
    return (
        <span className={[styles.badge, styles[tone]].join(' ')}>
            <span className={styles.statusDot} aria-hidden="true" />

            {children}
        </span>
    )
}

interface AlertProps {
    tone: FeedbackTone
    title: string
    children?: ReactNode
    announce?: boolean
}

export function Alert({ tone, title, children, announce = false }: AlertProps) {
    const Icon = feedbackIcons[tone]

    return (
        <div
            role={announce ? (tone === 'danger' ? 'alert' : 'status') : undefined}
            className={[styles.alert, styles[tone]].join(' ')}
        >
            <Icon size={20} aria-hidden="true" />

            <div className={styles.alertContent}>
                <strong className={styles.alertTitle}>{title}</strong>

                {children && <div className={styles.alertBody}>{children}</div>}
            </div>
        </div>
    )
}

interface ProgressBarProps {
    label: string
    value?: number
    max?: number
    showValue?: boolean
    showLabel?: boolean
}

export function ProgressBar({
    label,
    value,
    max = 100,
    showValue = true,
    showLabel = true,
}: ProgressBarProps) {
    const indeterminate = value === undefined

    const safeMax = Number.isFinite(max) && max > 0 ? max : 100

    const safeValue = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value ?? 0)) : 0

    const percentage = (safeValue / safeMax) * 100

    const style = {
        '--progress-value': `${percentage}%`,
    } as CSSProperties

    return (
        <div className={styles.progress}>
            {(showLabel || (showValue && !indeterminate)) && (
                <div className={styles.progressHeader}>
                    {showLabel && <span>{label}</span>}

                    {showValue && !indeterminate && (
                        <span aria-hidden="true" className={styles.progressValue}>
                            {Math.round(percentage)}%
                        </span>
                    )}
                </div>
            )}

            <div
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={safeMax}
                aria-valuenow={indeterminate ? undefined : safeValue}
                className={styles.progressTrack}
                data-indeterminate={indeterminate}
                style={style}
            >
                <div className={styles.progressFill} />
            </div>
        </div>
    )
}

interface SpinnerProps {
    label: string
}

export function Spinner({ label }: SpinnerProps) {
    return (
        <span role="status" className={styles.spinnerWrapper}>
            <span aria-hidden="true" className={styles.spinner} />

            <span>{label}</span>
        </span>
    )
}
