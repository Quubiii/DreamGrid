import type { ReactNode } from 'react'

import { BrandLogo } from '../../components/branding/BrandLogo'
import { HudPanel } from '../../components/layout/HudPanel'

import styles from './AccessTerminal.module.css'

interface AccessTerminalProps {
    title: string
    display?: boolean
    children: ReactNode
}

export function AccessTerminal({ title, display = false, children }: AccessTerminalProps) {
    return (
        <main className={`display-foundation ${styles.screen}`} data-display={display}>
            <header className={styles.brand}>
                <span className={styles.eyebrow}>DG // SECURE ACCESS TERMINAL</span>

                <h1>
                    <BrandLogo size="large" animate={false} />
                </h1>

                <span className={styles.subtitle}>WROCŁAW DREAM 2137</span>
            </header>

            <HudPanel title={title} accent="primary" animateIn={false} className={styles.panel}>
                {children}
            </HudPanel>

            <footer className={styles.footer}>LOCAL SYSTEM // OFFLINE FIRST</footer>
        </main>
    )
}
