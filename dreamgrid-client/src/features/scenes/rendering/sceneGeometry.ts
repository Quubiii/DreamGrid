import type { ContentFitMode, ContentTransform } from '../../../types/scene'

export const DEFAULT_TRANSFORM: ContentTransform = {
    offsetX: 0,
    offsetY: 0,
    scale: 1,
    rotationDegrees: 0,
    fitMode: 'Contain',
}

export const SCENE_LIMITS = {
    minScale: 0.05,
    maxScale: 20,
    maxOffset: 10,
    minRotation: -180,
    maxRotation: 180,
    maxFrameWidth: 0.1,
} as const

export const contentFitModes = [
    'Contain',
    'Cover',
    'Stretch',
] as const satisfies readonly ContentFitMode[]

export interface SceneViewport {
    width: number
    height: number
}

export interface SceneImageRect {
    x: number
    y: number
    width: number
    height: number
}

export const DEFAULT_VIEWPORT: SceneViewport = {
    width: 1920,
    height: 1080,
}

export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
}

export function getImageRect(
    viewport: SceneViewport,
    imageWidth: number,
    imageHeight: number,
    fitMode: ContentFitMode,
): SceneImageRect {
    if (fitMode === 'Stretch') {
        return {
            x: 0,
            y: 0,
            width: viewport.width,
            height: viewport.height,
        }
    }

    const scaleX = viewport.width / imageWidth
    const scaleY = viewport.height / imageHeight

    const scale = fitMode === 'Cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY)

    const width = imageWidth * scale
    const height = imageHeight * scale

    return {
        x: (viewport.width - width) / 2,
        y: (viewport.height - height) / 2,
        width,
        height,
    }
}

export function getSceneTransform(viewport: SceneViewport, transform: ContentTransform): string {
    const centerX = viewport.width / 2
    const centerY = viewport.height / 2

    const offsetX = transform.offsetX * viewport.width
    const offsetY = transform.offsetY * viewport.height

    return [
        `translate(${centerX + offsetX} ${centerY + offsetY})`,
        `rotate(${transform.rotationDegrees})`,
        `scale(${transform.scale})`,
        `translate(${-centerX} ${-centerY})`,
    ].join(' ')
}
