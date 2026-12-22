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
export function clientToMapPoint(
    clientX: number,
    clientY: number,
    group: SVGGElement | null,
    imageRect: SceneImageRect | null,
    clampToImage = false,
): MapPoint | null {
    if (!group || !imageRect) {
        return null
    }

    const matrix = group.getScreenCTM()

    if (!matrix) {
        return null
    }

    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())

    const x = (point.x - imageRect.x) / imageRect.width
    const y = (point.y - imageRect.y) / imageRect.height

    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return null
    }

    if (!clampToImage && (x < 0 || x > 1 || y < 0 || y > 1)) {
        return null
    }

    return {
        x: Math.max(0, Math.min(1, x)),
        y: Math.max(0, Math.min(1, y)),
    }
}

export function rectangleVertices(start: MapPoint, end: MapPoint): MapPoint[] {
    const left = Math.min(start.x, end.x)
    const right = Math.max(start.x, end.x)
    const top = Math.min(start.y, end.y)
    const bottom = Math.max(start.y, end.y)

    return [
        { x: left, y: top },
        { x: right, y: top },
        { x: right, y: bottom },
        { x: left, y: bottom },
    ]
}

export function pointInPolygon(point: MapPoint, vertices: readonly MapPoint[]): boolean {
    let inside = false

    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
        const a = vertices[i]
        const b = vertices[j]

        const intersects =
            a.y > point.y !== b.y > point.y &&
            point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x

        if (intersects) {
            inside = !inside
        }
    }

    return inside
}

function cross(a: MapPoint, b: MapPoint, c: MapPoint): number {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

function segmentsIntersect(a: MapPoint, b: MapPoint, c: MapPoint, d: MapPoint): boolean {
    const epsilon = 1e-10

    const overlaps = (a1: number, a2: number, b1: number, b2: number) =>
        Math.max(Math.min(a1, a2), Math.min(b1, b2)) <=
        Math.min(Math.max(a1, a2), Math.max(b1, b2)) + epsilon

    if (!overlaps(a.x, b.x, c.x, d.x) || !overlaps(a.y, b.y, c.y, d.y)) {
        return false
    }

    const sign = (value: number) => (Math.abs(value) <= epsilon ? 0 : Math.sign(value))

    return (
        sign(cross(a, b, c)) * sign(cross(a, b, d)) <= 0 &&
        sign(cross(c, d, a)) * sign(cross(c, d, b)) <= 0
    )
}

export function validZonePolygon(vertices: readonly MapPoint[]): boolean {
    const count = vertices.length

    if (count < 3 || count > FOG_LIMITS.maxVertices) {
        return false
    }

    const unique = new Set(vertices.map(point => `${point.x},${point.y}`))

    if (unique.size !== count) {
        return false
    }

    let area = 0

    for (let i = 0; i < count; i++) {
        const a = vertices[i]
        const b = vertices[(i + 1) % count]

        if (
            !Number.isFinite(a.x) ||
            !Number.isFinite(a.y) ||
            a.x < 0 ||
            a.x > 1 ||
            a.y < 0 ||
            a.y > 1
        ) {
            return false
        }

        area += a.x * b.y - b.x * a.y
    }

    if (Math.abs(area) < 1e-10) {
        return false
    }

    for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
            // Adjacent edges share a vertex.
            if (j === i + 1 || (i === 0 && j === count - 1)) {
                continue
            }

            if (
                segmentsIntersect(
                    vertices[i],
                    vertices[(i + 1) % count],
                    vertices[j],
                    vertices[(j + 1) % count],
                )
            ) {
                return false
            }
        }
    }

    return true
}
