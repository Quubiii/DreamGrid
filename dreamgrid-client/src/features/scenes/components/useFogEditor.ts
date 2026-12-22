import { useRef, useState } from 'react'

import type {
    FogOfWarConfiguration,
    FogOfWarMode,
    MapPoint,
    VisibilityZone,
} from '../../../types/scene'

import {
    FOG_LIMITS,
    fogsEqual,
    pointInPolygon,
    rectangleVertices,
    validZonePolygon,
} from '../rendering/fogGeometry'

export type FogTool = 'select' | 'rectangle' | 'polygon'

export type FogEditorError = 'invalidShape' | 'zoneLimit' | 'vertexLimit' | 'invalidName'

interface RectangleDrag {
    pointerId: number
    start: MapPoint
}

interface FogEditorOptions {
    fog: FogOfWarConfiguration
    onChange: (fog: FogOfWarConfiguration) => void
    makeZoneName: (number: number) => string
}

const MAX_HISTORY = 30

function createZoneId(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(16))

    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80

    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        hex.slice(12, 16),
        hex.slice(16, 20),
        hex.slice(20),
    ].join('-')
}

export function useFogEditor({ fog, onChange, makeZoneName }: FogEditorOptions) {
    const [tool, setTool] = useState<FogTool>('select')

    const [selectedId, setSelectedId] = useState<string | null>(null)

    const [replacementId, setReplacementId] = useState<string | null>(null)

    const [vertices, setVertices] = useState<MapPoint[]>([])

    const [history, setHistory] = useState<FogOfWarConfiguration[]>([])

    const [error, setError] = useState<FogEditorError | null>(null)

    const rectangleRef = useRef<RectangleDrag | null>(null)

    const selected = fog.zones.find(zone => zone.id === selectedId) ?? null

    const hasDraft = vertices.length > 0

    const canUndo = (tool === 'polygon' && hasDraft) || (!hasDraft && history.length > 0)

    function change(next: FogOfWarConfiguration) {
        if (fogsEqual(fog, next)) {
            return
        }

        setHistory(previous => [...previous, fog].slice(-MAX_HISTORY))

        setError(null)

        onChange(next)
    }

    function cancel() {
        rectangleRef.current = null

        setVertices([])
        setReplacementId(null)
        setTool('select')
        setError(null)
    }

    function begin(nextTool: FogTool, replace = false) {
        cancel()

        if (nextTool === 'select') {
            return
        }

        if (replace && !selected) {
            return
        }

        if (!replace && fog.zones.length >= FOG_LIMITS.maxZones) {
            setError('zoneLimit')
            return
        }

        setReplacementId(replace ? (selected?.id ?? null) : null)

        if (!replace) {
            setSelectedId(null)
        }

        setTool(nextTool)
    }

    function commitShape(points: MapPoint[]) {
        if (!validZonePolygon(points)) {
            setError('invalidShape')
            return false
        }

        if (replacementId) {
            const zone = fog.zones.find(item => item.id === replacementId)

            if (!zone) {
                cancel()
                return false
            }

            change({
                ...fog,
                zones: fog.zones.map(item =>
                    item.id === replacementId
                        ? {
                              ...item,
                              vertices: points,
                          }
                        : item,
                ),
            })

            setSelectedId(replacementId)
            cancel()

            return true
        }

        if (fog.zones.length >= FOG_LIMITS.maxZones) {
            setError('zoneLimit')
            return false
        }

        let number = fog.zones.length + 1

        while (fog.zones.some(zone => zone.name === makeZoneName(number))) {
            number++
        }

        const zone: VisibilityZone = {
            id: createZoneId(),
            name: makeZoneName(number),
            vertices: points,
            isRevealed: false,
        }

        change({
            ...fog,
            zones: [...fog.zones, zone],
        })

        setSelectedId(zone.id)
        cancel()

        return true
    }

    function pointerDown(point: MapPoint, pointerId: number): boolean {
        setError(null)

        if (tool === 'select') {
            const zone = [...fog.zones].reverse().find(item => pointInPolygon(point, item.vertices))

            setSelectedId(zone?.id ?? null)

            return false
        }

        if (tool === 'rectangle') {
            rectangleRef.current = {
                pointerId,
                start: point,
            }

            setVertices(rectangleVertices(point, point))

            return true
        }

        if (vertices.length >= FOG_LIMITS.maxVertices) {
            setError('vertexLimit')
            return false
        }

        setVertices(previous => [...previous, point])

        return false
    }

    function pointerMove(point: MapPoint, pointerId: number) {
        const drag = rectangleRef.current

        if (!drag || drag.pointerId !== pointerId) {
            return
        }

        setVertices(rectangleVertices(drag.start, point))
    }

    function pointerUp(point: MapPoint, pointerId: number) {
        const drag = rectangleRef.current

        if (!drag || drag.pointerId !== pointerId) {
            return
        }

        rectangleRef.current = null

        const points = rectangleVertices(drag.start, point)

        if (!commitShape(points)) {
            setVertices([])
        }
    }

    function cancelPointer(pointerId: number) {
        if (rectangleRef.current?.pointerId !== pointerId) {
            return
        }

        rectangleRef.current = null

        setVertices([])
    }

    function finishPolygon() {
        if (tool === 'polygon') {
            commitShape(vertices)
        }
    }

    function selectZone(id: string) {
        cancel()
        setSelectedId(id)
    }

    function setMode(mode: FogOfWarMode) {
        change({
            ...fog,
            mode,
        })
    }

    function renameSelected(name: string) {
        if (!selected) {
            return
        }

        name = name.trim()

        if (!name || name.length > FOG_LIMITS.maxNameLength) {
            setError('invalidName')
            return
        }

        change({
            ...fog,
            zones: fog.zones.map(zone => (zone.id === selected.id ? { ...zone, name } : zone)),
        })
    }

    function toggleZone(id: string) {
        change({
            ...fog,
            zones: fog.zones.map(zone =>
                zone.id === id
                    ? {
                          ...zone,
                          isRevealed: !zone.isRevealed,
                      }
                    : zone,
            ),
        })
    }

    function setAllVisibility(isRevealed: boolean) {
        change({
            ...fog,
            zones: fog.zones.map(zone => ({
                ...zone,
                isRevealed,
            })),
        })
    }

    function removeSelected() {
        if (!selected) {
            return
        }

        change({
            ...fog,
            zones: fog.zones.filter(zone => zone.id !== selected.id),
        })

        setSelectedId(null)
    }

    function undo() {
        if (tool === 'polygon' && hasDraft) {
            setVertices(previous => previous.slice(0, -1))

            setError(null)

            return
        }

        if (hasDraft) {
            return
        }

        const previous = history.at(-1)

        if (!previous) {
            return
        }

        cancel()

        setHistory(items => items.slice(0, -1))

        onChange(previous)
    }

    return {
        fog,
        tool,
        selected,
        hasDraft,
        canUndo,
        error,

        vertexCount: vertices.length,

        editing: {
            selectedZoneId: selected?.id ?? null,
            vertices,
            closed: tool === 'rectangle',
        },

        begin,
        cancel,
        pointerDown,
        pointerMove,
        pointerUp,
        cancelPointer,
        finishPolygon,
        selectZone,
        setMode,
        renameSelected,
        toggleZone,
        setAllVisibility,
        removeSelected,
        undo,
    }
}

export type FogEditor = ReturnType<typeof useFogEditor>
