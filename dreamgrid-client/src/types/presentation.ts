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
