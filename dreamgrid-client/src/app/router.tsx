import {
    Link,
    Navigate,
    Route,
    Routes,
} from 'react-router'

import { useTranslation } from 'react-i18next'

import { LocaleProvider } from '../i18n/LocaleProvider'
import { ThemeProvider } from '../themes/ThemeProvider'

import { DashboardPage } from
        '../features/dashboard/DashboardPage'

import { DisplayPage } from
        '../display/screens/DisplayPage'

function NotFoundPage() {
    const { t } = useTranslation([
        'system',
        'navigation',
    ])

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
            <Route
                path="/"
                element={
                    <Navigate to="/admin" replace />
                }
            />

            <Route
                path="/admin"
                element={
                    <ThemeProvider scope="admin">
                        <LocaleProvider scope="admin">
                            <DashboardPage />
                        </LocaleProvider>
                    </ThemeProvider>
                }
            />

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