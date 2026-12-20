export type PresentationMode =
    'Battlemap' | 'WorldMap' | 'SceneIllustration' | 'Handout' | 'Ambient'

export type ContentFitMode = 'Contain' | 'Cover' | 'Stretch'

export interface ContentTransform {
    offsetX: number
    offsetY: number
    scale: number
    rotationDegrees: number
    fitMode: ContentFitMode
}

export interface GridConfiguration {
    visible: boolean
    cellSize: number
    offsetX: number
    offsetY: number
    color: string
    opacity: number
}

export interface SceneConfiguration {
    transform: ContentTransform
    backgroundColor: string | null
    frameColor: string | null
    frameWidth: number | null
    grid?: GridConfiguration | null
}

export interface Scene {
    id: string
    name: string
    assetId: string | null
    presentationMode: PresentationMode
    createdAt: string
    configuration: SceneConfiguration
    gmNotes: string
}

export interface CreateSceneInput {
    name: string
    assetId: string | null
    presentationMode: PresentationMode
}

export interface UpdateSceneInput extends CreateSceneInput {
    configuration: SceneConfiguration
    gmNotes: string
}

export interface DuplicateSceneInput {
    name: string
}

export const presentationModes = [
    'Battlemap',
    'WorldMap',
    'SceneIllustration',
    'Handout',
    'Ambient',
] as const satisfies readonly PresentationMode[]
