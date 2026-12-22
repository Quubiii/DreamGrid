import { useId } from 'react'

import type { FogOfWarConfiguration } from '../../../types/scene'

import type { SceneImageRect } from './sceneGeometry'

import { getZoneCenter, toPolygonPoints } from './fogGeometry'

export type FogAudience = 'gm' | 'players'

interface FogOfWarLayerProps {
    fog: FogOfWarConfiguration
    imageRect: SceneImageRect
    audience: FogAudience
}

const GM_FOG_OPACITY = 0.55

export function FogOfWarLayer({ fog, imageRect, audience }: FogOfWarLayerProps) {
    const maskId = useId()

    const isGm = audience === 'gm'

    const isDisabled = fog.mode === 'Disabled'

    if (isDisabled && !isGm) {
        return null
    }

    const revealMode = fog.mode === 'RevealZones'

    const maskZones = fog.zones.filter(zone => (revealMode ? zone.isRevealed : !zone.isRevealed))

    return (
        <g pointerEvents="none" aria-hidden="true">
            {!isDisabled && (
                <>
                    <defs>
                        <mask
                            id={maskId}
                            maskUnits="userSpaceOnUse"
                            maskContentUnits="userSpaceOnUse"
                            x={imageRect.x}
                            y={imageRect.y}
                            width={imageRect.width}
                            height={imageRect.height}
                        >
                            <rect {...imageRect} fill={revealMode ? '#FFFFFF' : '#000000'} />

                            {maskZones.map(zone => (
                                <polygon
                                    key={zone.id}
                                    points={toPolygonPoints(zone.vertices, imageRect)}
                                    fill={revealMode ? '#000000' : '#FFFFFF'}
                                />
                            ))}
                        </mask>
                    </defs>

                    <rect
                        {...imageRect}
                        fill="#000000"
                        opacity={isGm ? GM_FOG_OPACITY : 1}
                        mask={`url(#${maskId})`}
                    />
                </>
            )}

            {isGm &&
                fog.zones.map(zone => {
                    const center = getZoneCenter(zone.vertices, imageRect)

                    const color = zone.isRevealed ? '#4ADE80' : '#F87171'

                    return (
                        <g key={zone.id}>
                            <polygon
                                points={toPolygonPoints(zone.vertices, imageRect)}
                                fill="none"
                                stroke={color}
                                strokeWidth={2}
                                strokeDasharray="8 5"
                                vectorEffect="non-scaling-stroke"
                            />

                            {zone.name && (
                                <text
                                    x={center.x}
                                    y={center.y}
                                    fill="#FFFFFF"
                                    stroke="#000000"
                                    strokeWidth={4}
                                    strokeLinejoin="round"
                                    paintOrder="stroke"
                                    fontSize={24}
                                    fontWeight={600}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                >
                                    {zone.name}
                                </text>
                            )}
                        </g>
                    )
                })}
        </g>
    )
}
