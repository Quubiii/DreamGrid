import { useTranslation } from 'react-i18next'

import { ApiError } from '../api/httpClient'

export function useApiErrorMessage() {
    const { t } = useTranslation('system')
    const { t: common } = useTranslation('common')

    return (error: unknown): string => {
        if (
            error instanceof ApiError &&
            error.status === 503 &&
            error.message === 'Backend unavailable'
        ) {
            return t('backend.unavailable')
        }

        if (error instanceof Error) {
            return error.message
        }

        return common('errors.unexpected')
    }
}
