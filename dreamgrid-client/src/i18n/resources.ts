import plCommon from './locales/pl/common.json'
import plSystem from './locales/pl/system.json'
import plNavigation from './locales/pl/navigation.json'

import enCommon from './locales/en/common.json'
import enSystem from './locales/en/system.json'
import enNavigation from './locales/en/navigation.json'

const en = {
    common: enCommon,
    system: enSystem,
    navigation: enNavigation,
}

const pl = {
    common: plCommon,
    system: plSystem,
    navigation: plNavigation,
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
] as const