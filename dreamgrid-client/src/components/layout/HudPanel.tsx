import { useId } from 'react'

import type { ReactNode } from 'react'

import frame from '../ui/Frame.module.css'
import styles from './HudPanel.module.css'

interface HudPanelProps {
    title: string
    children: ReactNode

    subtitle?: string
    actions?: ReactNode

    accent?: 'primary' | 'secondary' | 'neutral'

    animateIn?: boolean

    className?: string
}

export function HudPanel({
    title,
    subtitle,
    actions,
    children,
    accent = 'secondary',
    animateIn = true,
    className = '',
}: HudPanelProps) {
    const titleId = useId()

    return (
        <section
            aria-labelledby={titleId}
            data-motion-effect={animateIn ? 'reveal' : undefined}
            className={[frame.frame, styles.panel, styles[accent], className]
                .filter(Boolean)
                .join(' ')}
        >
            <span className={frame.decoration} aria-hidden="true" />

            <header className={styles.header}>
                <div className={styles.heading}>
                    <h2 id={titleId} className={styles.title}>
                        {title}
                    </h2>

                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </div>

                {actions && <div className={styles.actions}>{actions}</div>}
            </header>

            <div className={styles.content}>{children}</div>
        </section>
    )
}
