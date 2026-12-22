import plCommon from './locales/pl/common.json'
import plSystem from './locales/pl/system.json'
import plNavigation from './locales/pl/navigation.json'
import plAssets from './locales/pl/assets.json'
import plScenes from './locales/pl/scenes.json'
import plStorage from './locales/pl/storage.json'

import enCommon from './locales/en/common.json'
import enSystem from './locales/en/system.json'
import enNavigation from './locales/en/navigation.json'
import enAssets from './locales/en/assets.json'
import enScenes from './locales/en/scenes.json'
import enStorage from './locales/en/storage.json'

import plLive from './locales/pl/live.json'
import enLive from './locales/en/live.json'

import plSessions from './locales/pl/sessions.json'
import enSessions from './locales/en/sessions.json'

const en = {
    common: enCommon,
    system: enSystem,
    navigation: enNavigation,
    assets: enAssets,
    scenes: enScenes,
    storage: enStorage,
    live: enLive,
    sessions: enSessions,
}

const pl = {
    common: plCommon,
    system: plSystem,
    navigation: plNavigation,
    assets: plAssets,
    scenes: plScenes,
    storage: plStorage,
    live: plLive,
    sessions: plSessions,
} satisfies typeof en

export const resources = {
    en,
    pl,
} as const

export const defaultNamespace = 'common'

export const namespaces = [
    'common',
    'system',
    'navigation',
    'assets',
    'scenes',
    'storage',
    'live',
    'sessions',
] as const
