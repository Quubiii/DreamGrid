import { useTranslation } from 'react-i18next'

import { ApiError } from '../api/httpClient'

export function useApiErrorMessage() {
    const { t } = useTranslation('system')
    const { t: common } = useTranslation('common')
    const { t: scenes } = useTranslation('scenes')

    return (error: unknown): string => {
        if (error instanceof ApiError) {
            if (
                error.status === 503 &&
                error.message === 'Backend unavailable'
            ) {
                return t('backend.unavailable')
            }

            if (
                error.status === 409 &&
                error.message === 'The published scene cannot be deleted.'
            ) {
                return scenes('publishedSceneCannotBeDeleted')
            }
        }

        if (error instanceof Error) {
            return error.message
        }

        return common('errors.unexpected')
    }
}