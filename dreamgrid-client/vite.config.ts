import { ServerResponse } from 'node:http'

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: true,
        proxy: {
            '/api': {
                target: 'http://localhost:5080',
                changeOrigin: true,

                configure: proxy => {
                    proxy.on('error', (_error, _request, response) => {
                        if (
                            !(response instanceof ServerResponse) ||
                            response.headersSent ||
                            response.writableEnded ||
                            response.destroyed
                        ) {
                            return
                        }

                        response.writeHead(503, {
                            'Content-Type': 'application/json',
                            'Cache-Control': 'no-store',
                        })

                        response.end(
                            JSON.stringify({
                                title: 'Backend unavailable',
                            }),
                        )
                    })
                },
            },

            '/hubs': {
                target: 'http://localhost:5080',
                changeOrigin: true,
                ws: true,
            },
        },
    },
})
