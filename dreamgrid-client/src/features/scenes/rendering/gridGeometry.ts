import type { GridConfiguration } from '../../../types/scene'

export const GRID_LIMITS = {
    minCellSize: 10,
    maxCellSize: 400,
    maxOffset: 400,
} as const

export const DEFAULT_GRID: GridConfiguration = {
    visible: false,
    cellSize: 80,
    offsetX: 0,
    offsetY: 0,
    color: '#FFFFFF',
    opacity: 0.5,
}

export function resolveGrid(grid: GridConfiguration | null | undefined): GridConfiguration {
    return grid ?? DEFAULT_GRID
}

export function gridsEqual(
    first: GridConfiguration | null | undefined,
    second: GridConfiguration | null | undefined,
): boolean {
    const a = resolveGrid(first)
    const b = resolveGrid(second)

    return (
        a.visible === b.visible &&
        a.cellSize === b.cellSize &&
        a.offsetX === b.offsetX &&
        a.offsetY === b.offsetY &&
        a.color.toUpperCase() === b.color.toUpperCase() &&
        a.opacity === b.opacity
    )
}
