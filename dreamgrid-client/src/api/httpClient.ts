export class ApiError extends Error {
    readonly status: number

    constructor(status: number, message: string) {
        super(message)

        this.name = 'ApiError'
        this.status = status
    }
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const headers = new Headers(options.headers)

    if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json')
    }

    const method = (options.method ?? 'GET').toUpperCase()

    if (method !== 'GET' && method !== 'HEAD') {
        headers.set('X-DreamGrid-Request', '1')
    }

    const response = await fetch(path, {
        ...options,
        credentials: 'same-origin',
        headers,
    })

    if (!response.ok) {
        if (response.status === 401 && !path.startsWith('/api/auth/')) {
            window.dispatchEvent(new Event('dreamgrid:unauthorized'))
        }
        let message = `Request failed (${response.status}).`

        try {
            const body = await response.json()

            if (typeof body.error === 'string') {
                message = body.error
            } else if (typeof body.detail === 'string') {
                message = body.detail
            } else if (typeof body.title === 'string') {
                message = body.title
            }
        } catch {
            // The response may not contain JSON.
        }

        throw new ApiError(response.status, message)
    }

    return response
}

export async function apiJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const response = await apiFetch(path, options)

    return response.json() as Promise<T>
}
