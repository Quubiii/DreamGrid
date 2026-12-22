import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'

import {
    Database,
    ExternalLink,
    Images,
    LayoutDashboard,
    Layers,
    Monitor,
    Radio,
    Settings,
    Swords,
} from 'lucide-react'

import { BrandLogo } from '../../components/branding/BrandLogo'

import { useSystemHealth } from '../../features/system/hooks/useSystemHealth'

import { SystemStatusBar } from './SystemStatusBar'

import styles from './AdminShell.module.css'

const operationItems = [
    {
        to: '/admin',
        label: 'modules.dashboard',
        icon: LayoutDashboard,
        end: true,
    },
    {
        to: '/admin/assets',
        label: 'modules.assets',
        icon: Images,
        end: false,
    },
    {
        to: '/admin/scenes',
        label: 'modules.scenes',
        icon: Layers,
        end: false,
    },
    {
        to: '/admin/sessions',
        label: 'modules.sessions',
        icon: Swords,
        end: false,
    },
    {
        to: '/admin/live',
        label: 'modules.live',
        icon: Radio,
        end: false,
    },
] as const

const configurationItems = [
    {
        to: '/admin/storage',
        label: 'modules.storage',
        icon: Database,
        end: false,
    },
    {
        to: '/admin/settings',
        label: 'modules.settings',
        icon: Settings,
        end: false,
    },
] as const

export interface AdminOutletContext {
    health: ReturnType<typeof useSystemHealth>
}

export function AdminShell() {
    const { t } = useTranslation('navigation')

    const location = useLocation()

    const focusMode =
        location.pathname.replace(/\/$/, '') === '/admin/live' &&
        new URLSearchParams(location.search).get('focus') === '1'

    const health = useSystemHealth()

    const outletContext: AdminOutletContext = {
        health,
    }

    return (
        <div className={styles.shell} data-focus={focusMode}>
            <a href="#gm-workspace" className={styles.skipLink}>
                {t('skipToWorkspace')}
            </a>

            <header className={styles.header}>
                <Link to="/admin" className={styles.brandLink}>
                    <BrandLogo animate={false} />
                </Link>

                <span className={styles.commandLabel}>GM // {t('commandInterface')}</span>

                <Link
                    to="/display"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.displayLink}
                >
                    <Monitor size={18} aria-hidden="true" />

                    <span>{t('openDisplay')}</span>

                    <ExternalLink size={14} aria-hidden="true" />
                </Link>
            </header>

            <aside className={styles.sidebar}>
                <nav className={styles.navigation} aria-label={t('navigationLabel')}>
                    <div className={styles.navGroup}>
                        <span className={styles.navGroupLabel}>{t('operations')}</span>

                        {operationItems.map(item => {
                            const Icon = item.icon

                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.end}
                                    className={styles.navLink}
                                >
                                    <Icon size={20} aria-hidden="true" />

                                    <span>{t(item.label)}</span>
                                </NavLink>
                            )
                        })}
                    </div>

                    <div className={styles.navGroup}>
                        <span className={styles.navGroupLabel}>{t('configuration')}</span>

                        {configurationItems.map(item => {
                            const Icon = item.icon

                            return (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.end}
                                    className={styles.navLink}
                                >
                                    <Icon size={20} aria-hidden="true" />

                                    <span>{t(item.label)}</span>
                                </NavLink>
                            )
                        })}
                    </div>
                </nav>
            </aside>

            <main id="gm-workspace" className={styles.workspace} tabIndex={-1}>
                <Outlet context={outletContext} />
            </main>

            <SystemStatusBar health={health} />
        </div>
    )
}
