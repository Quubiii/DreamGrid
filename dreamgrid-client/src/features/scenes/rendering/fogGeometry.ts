import type { FogOfWarConfiguration, FogOfWarMode, PresentationMode } from '../../../types/scene'

export const FOG_LIMITS = {
    maxZones: 128,
    maxVertices: 64,
    maxNameLength: 100,
} as const

export const DEFAULT_FOG: FogOfWarConfiguration = {
    mode: 'Disabled',
    zones: [],
}

export const fogOfWarModes = [
    'Disabled',
    'ConcealZones',
    'RevealZones',
] as const satisfies readonly FogOfWarMode[]

export function resolveFog(fog: FogOfWarConfiguration | null | undefined): FogOfWarConfiguration {
    return fog ?? DEFAULT_FOG
}

export function supportsFog(mode: PresentationMode): boolean {
    return mode === 'Battlemap' || mode === 'WorldMap'
}

export function fogsEqual(
    first: FogOfWarConfiguration | null | undefined,
    second: FogOfWarConfiguration | null | undefined,
): boolean {
    const a = resolveFog(first)
    const b = resolveFog(second)

    if (a.mode !== b.mode || a.zones.length !== b.zones.length) {
        return false
    }

    return a.zones.every((zone, index) => {
        const other = b.zones[index]

        if (
            !other ||
            zone.id !== other.id ||
            zone.name !== other.name ||
            zone.isRevealed !== other.isRevealed ||
            zone.vertices.length !== other.vertices.length
        ) {
            return false
        }

        return zone.vertices.every((point, pointIndex) => {
            const otherPoint = other.vertices[pointIndex]

            return otherPoint !== undefined && point.x === otherPoint.x && point.y === otherPoint.y
        })
    })
}
