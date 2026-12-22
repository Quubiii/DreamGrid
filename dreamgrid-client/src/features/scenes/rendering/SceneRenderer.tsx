import { getAssetImageUrl } from '../../../api/assetApi'

import type { Asset } from '../../../types/asset'
import type { SceneConfiguration } from '../../../types/scene'

import { DEFAULT_VIEWPORT, getImageRect, getSceneTransform } from './sceneGeometry'

import type { SceneViewport } from './sceneGeometry'

import { TacticalGrid } from './TacticalGrid'
import { resolveGrid } from './gridGeometry'

import { FogOfWarLayer } from './FogOfWarLayer'
import type { FogAudience } from './FogOfWarLayer'

import { resolveFog } from './fogGeometry'

import type { Ref } from 'react'

import { FogEditingLayer, type FogEditingState } from './FogEditingLayer'

import styles from './SceneRenderer.module.css'

interface SceneRendererProps {
    asset: Pick<Asset, 'id' | 'width' | 'height'> | null

    configuration: SceneConfiguration

    viewport?: SceneViewport
    label: string

    audience?: FogAudience

    mapGroupRef?: Ref<SVGGElement>
    fogEditing?: FogEditingState

    onImageLoad?: () => void
    onImageError?: () => void
}

export function SceneRenderer({
    asset,
    configuration,
    viewport = DEFAULT_VIEWPORT,
    label,
    audience = 'players',
    mapGroupRef,
    fogEditing,
    onImageLoad,
    onImageError,
}: SceneRendererProps) {
    const { width, height } = viewport

    const { transform, backgroundColor, frameColor, frameWidth } = configuration

    const grid = resolveGrid(configuration.grid)

    const fog = resolveFog(configuration.fogOfWar)

    const imageRect = asset
        ? getImageRect(viewport, asset.width, asset.height, transform.fitMode)
        : null

    const frameThickness = Math.min(width, height) * (frameWidth ?? 0)

    return (
        <svg
            className={styles.viewport}
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={label}
        >
            <rect width={width} height={height} fill={backgroundColor ?? '#000000'} />

            {asset && imageRect && (
                <g ref={mapGroupRef} transform={getSceneTransform(viewport, transform)}>
                    <image
                        href={getAssetImageUrl(asset.id)}
                        x={imageRect.x}
                        y={imageRect.y}
                        width={imageRect.width}
                        height={imageRect.height}
                        preserveAspectRatio="none"
                        onLoad={onImageLoad}
                        onError={onImageError}
                    />

                    <FogOfWarLayer fog={fog} imageRect={imageRect} audience={audience} />
                    {audience === 'gm' && fogEditing && (
                        <FogEditingLayer
                            editing={fogEditing}
                            zones={fog.zones}
                            imageRect={imageRect}
                        />
                    )}
                </g>
            )}

            <TacticalGrid grid={grid} viewport={viewport} />

            {frameThickness > 0 && (
                <rect
                    x={frameThickness / 2}
                    y={frameThickness / 2}
                    width={width - frameThickness}
                    height={height - frameThickness}
                    fill="none"
                    stroke={frameColor ?? '#FFFFFF'}
                    strokeWidth={frameThickness}
                    pointerEvents="none"
                />
            )}
        </svg>
    )
}
