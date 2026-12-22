import type { MapPoint, VisibilityZone } from '../../../types/scene'

import type { SceneImageRect } from './sceneGeometry'

import { mapPointToImagePoint, toPolygonPoints } from './fogGeometry'

export interface FogEditingState {
    selectedZoneId: string | null
    vertices: readonly MapPoint[]
    closed: boolean
}

interface FogEditingLayerProps {
    editing: FogEditingState
    zones: readonly VisibilityZone[]
    imageRect: SceneImageRect
}

export function FogEditingLayer({ editing, zones, imageRect }: FogEditingLayerProps) {
    const selected = zones.find(zone => zone.id === editing.selectedZoneId)

    const points = toPolygonPoints(editing.vertices, imageRect)

    const vertexRadius = Math.min(imageRect.width, imageRect.height) * 0.006

    return (
        <g pointerEvents="none" aria-hidden="true">
            {selected && (
                <polygon
                    points={toPolygonPoints(selected.vertices, imageRect)}
                    fill="#22D3EE"
                    fillOpacity={0.06}
                    stroke="#22D3EE"
                    strokeWidth={2}
                    vectorEffect="non-scaling-stroke"
                />
            )}

            {editing.vertices.length > 0 && (
                <>
                    {editing.closed ? (
                        <polygon
                            points={points}
                            fill="#22D3EE"
                            fillOpacity={0.15}
                            stroke="#22D3EE"
                            strokeWidth={2}
                            vectorEffect="non-scaling-stroke"
                        />
                    ) : (
                        <polyline
                            points={points}
                            fill="none"
                            stroke="#22D3EE"
                            strokeWidth={2}
                            vectorEffect="non-scaling-stroke"
                        />
                    )}

                    {editing.vertices.map((vertex, index) => {
                        const point = mapPointToImagePoint(vertex, imageRect)

                        return (
                            <circle
                                key={index}
                                cx={point.x}
                                cy={point.y}
                                r={vertexRadius}
                                fill="#22D3EE"
                                stroke="#FFFFFF"
                                strokeWidth={1}
                                vectorEffect="non-scaling-stroke"
                            />
                        )
                    })}
                </>
            )}
        </g>
    )
}
