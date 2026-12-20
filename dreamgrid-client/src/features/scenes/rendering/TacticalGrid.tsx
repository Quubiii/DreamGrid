import { useId } from 'react'

import type { GridConfiguration } from '../../../types/scene'

import type { SceneViewport } from './sceneGeometry'

interface TacticalGridProps {
    grid: GridConfiguration
    viewport: SceneViewport
}

export function TacticalGrid({ grid, viewport }: TacticalGridProps) {
    const patternId = useId()

    if (!grid.visible || grid.opacity <= 0) {
        return null
    }

    const size = grid.cellSize

    if (!Number.isFinite(size) || size <= 0) {
        return null
    }

    return (
        <g pointerEvents="none" aria-hidden="true">
            <defs>
                <pattern
                    id={patternId}
                    x={grid.offsetX}
                    y={grid.offsetY}
                    width={size}
                    height={size}
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d={`M ${size} 0 H 0 V ${size}`}
                        fill="none"
                        stroke={grid.color}
                        strokeWidth={2}
                        strokeOpacity={grid.opacity}
                    />
                </pattern>
            </defs>

            <rect width={viewport.width} height={viewport.height} fill={`url(#${patternId})`} />
        </g>
    )
}
