import type {
    FogOfWarConfiguration,
    FogOfWarMode,
    PresentationMode,
    MapPoint,
} from '../../../types/scene'

import type { SceneImageRect } from './sceneGeometry'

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

export function mapPointToImagePoint(point: MapPoint, imageRect: SceneImageRect): MapPoint {
    return {
        x: imageRect.x + point.x * imageRect.width,
        y: imageRect.y + point.y * imageRect.height,
    }
}

export function toPolygonPoints(vertices: readonly MapPoint[], imageRect: SceneImageRect): string {
    return vertices
        .map(point => {
            const mapped = mapPointToImagePoint(point, imageRect)

            return `${mapped.x},${mapped.y}`
        })
        .join(' ')
}

export function getZoneCenter(vertices: readonly MapPoint[], imageRect: SceneImageRect): MapPoint {
    if (vertices.length === 0) {
        return mapPointToImagePoint({ x: 0.5, y: 0.5 }, imageRect)
    }

    const center = vertices.reduce(
        (result, point) => ({
            x: result.x + point.x,
            y: result.y + point.y,
        }),
        { x: 0, y: 0 },
    )

    return mapPointToImagePoint(
        {
            x: center.x / vertices.length,
            y: center.y / vertices.length,
        },
        imageRect,
    )
}
