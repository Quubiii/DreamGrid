export type HealthStatus = 'Online' | 'Degraded'

export interface HealthChecks {
    api: boolean
    database: boolean
    storage: boolean
}

export interface HealthResponse {
    name: string
    status: HealthStatus
    version: string
    checks: HealthChecks
}
