import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'

import { queryClient } from './app/queryClient'
import { initializeLocalization } from './i18n'
import { initializeAppearanceSync } from './stores/appearanceStore'

import App from './App'

import './index.css'

window.addEventListener('pageshow', event => {
    if (event.persisted) {
        window.location.reload()
    }
})

async function bootstrap(): Promise<void> {
    initializeAppearanceSync()

    await initializeLocalization()

    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </QueryClientProvider>
        </StrictMode>,
    )
}

void bootstrap().catch(error => {
    console.error('Application initialization failed.', error)

    const root = document.getElementById('root')

    if (root) {
        root.textContent =
            'Nie udało się uruchomić aplikacji. / ' + 'Application initialization failed.'
    }
})
