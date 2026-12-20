import { Link, Navigate, Route, Routes } from 'react-router'

import { useTranslation } from 'react-i18next'

import { LocaleProvider } from '../i18n/LocaleProvider'
import { ThemeProvider } from '../themes/ThemeProvider'

import { AdminShell } from '../admin/layout/AdminShell'
import { PendingModulePage } from '../admin/screens/PendingModulePage'

import { DashboardPage } from '../features/dashboard/DashboardPage'
import { SettingsPage } from '../features/settings/SettingsPage'

import { DisplayPage } from '../display/screens/DisplayPage'

import { AssetLibraryPage } from '../features/assets/AssetLibraryPage'

import { SceneManagementPage } from '../features/scenes/SceneManagementPage'

import { StorageManagementPage } from '../features/storage/StorageManagementPage'

import { LiveControlPage } from '../features/presentation/LiveControlPage'

function NotFoundPage() {
    const { t } = useTranslation(['system', 'navigation'])

    return (
        <main className="foundation-page">
            <h1>404</h1>

            <p>
                {t('notFound.message', {
                    ns: 'system',
                })}
            </p>

            <Link to="/admin">
                {t('returnToDashboard', {
                    ns: 'navigation',
                })}
            </Link>
        </main>
    )
}

export function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/admin" replace />} />

            <Route
                path="/admin"
                element={
                    <ThemeProvider scope="admin">
                        <LocaleProvider scope="admin">
                            <AdminShell />
                        </LocaleProvider>
                    </ThemeProvider>
                }
            >
                <Route index element={<DashboardPage />} />

                <Route path="assets" element={<AssetLibraryPage />} />

                <Route path="scenes" element={<SceneManagementPage />} />

                <Route path="sessions" element={<PendingModulePage module="sessions" />} />

                <Route path="live" element={<LiveControlPage />} />

                <Route path="storage" element={<StorageManagementPage />} />

                <Route path="settings" element={<SettingsPage />} />
            </Route>

            <Route
                path="/display"
                element={
                    <ThemeProvider scope="display">
                        <LocaleProvider scope="display">
                            <DisplayPage />
                        </LocaleProvider>
                    </ThemeProvider>
                }
            />

            <Route
                path="*"
                element={
                    <ThemeProvider scope="admin">
                        <LocaleProvider scope="admin">
                            <NotFoundPage />
                        </LocaleProvider>
                    </ThemeProvider>
                }
            />
        </Routes>
    )
}
