import type { PresentationMode, SceneConfiguration } from './scene'

export type DisplayMode = 'Welcome' | 'Scene' | 'Blackout'

export type PresentationConnectionStatus =
    'connecting' | 'connected' | 'reconnecting' | 'disconnected'

export interface PresentationAsset {
    id: string
    width: number
    height: number
}

export interface PublishedScene {
    sceneId: string
    presentationMode: PresentationMode
    asset: PresentationAsset | null
    configuration: SceneConfiguration
}

export interface PresentationState {
    revision: number
    mode: DisplayMode
    scene: PublishedScene | null
}

export type DisplayRenderStatus = 'Loading' | 'Ready' | 'Error' | 'Calibration'

export interface DisplayGeometry {
    viewportWidth: number
    viewportHeight: number
    devicePixelRatio: number
}

export interface DisplayFeedbackInput {
    displayId: string
    sequence: number
    revision: number
    renderedRevision: number | null
    status: DisplayRenderStatus
    geometry?: DisplayGeometry | null
    calibrationDiameter?: number | null
}

export interface DisplayFeedback extends DisplayFeedbackInput {
    lastSeenAt: string
}
