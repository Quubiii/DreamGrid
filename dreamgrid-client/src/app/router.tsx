import {
    Link,
    Navigate,
    Route,
    Routes,
} from 'react-router'

import { DashboardPage } from
        '../features/dashboard/DashboardPage'

import { DisplayPage } from
        '../display/screens/DisplayPage'

export function AppRouter() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/admin" replace />}
            />

            <Route
                path="/admin"
                element={<DashboardPage />}
            />

            <Route
                path="/display"
                element={<DisplayPage />}
            />

            <Route
                path="*"
                element={
                    <main className="foundation-page">
                        <h1>404</h1>
                        <p>Page not found.</p>
                        <Link to="/admin">
                            Return to dashboard
                        </Link>
                    </main>
                }
            />
        </Routes>
    )
}