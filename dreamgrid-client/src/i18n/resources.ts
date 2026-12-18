import plCommon from './locales/pl/common.json'
import plSystem from './locales/pl/system.json'
import plNavigation from './locales/pl/navigation.json'
import plAssets from './locales/pl/assets.json'

import enCommon from './locales/en/common.json'
import enSystem from './locales/en/system.json'
import enNavigation from './locales/en/navigation.json'
import enAssets from './locales/en/assets.json'

const en = {
    common: enCommon,
    system: enSystem,
    navigation: enNavigation,
    assets: enAssets,
}

const pl = {
    common: plCommon,
    system: plSystem,
    navigation: plNavigation,
    assets: plAssets,
} satisfies typeof en

export const resources = {
    en,
    pl,
} as const

export const defaultNamespace = 'common'

export const namespaces = ['common', 'system', 'navigation', 'assets'] as const
