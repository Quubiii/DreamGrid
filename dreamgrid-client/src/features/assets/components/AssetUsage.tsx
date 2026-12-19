import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { getAssetUsage } from '../../../api/assetApi'

import { Alert, ProgressBar, StatusBadge } from '../../../components/feedback/Feedback'

import { Button } from '../../../components/ui/Controls'

import styles from '../AssetLibraryPage.module.css'

interface AssetUsageProps {
    assetId: string
}

export function AssetUsage({ assetId }: AssetUsageProps) {
    const { t } = useTranslation('assets')
    const { t: common } = useTranslation('common')

    const usage = useQuery({
        queryKey: ['assets', 'usage', assetId],

        queryFn: ({ signal }) => getAssetUsage(assetId, signal),

        staleTime: 0,
        retry: false,
    })

    return (
        <section className={styles.usageSection}>
            <h3 className={styles.managementHeading}>{t('management.usage')}</h3>

            {usage.isPending && (
                <ProgressBar label={t('management.checkingUsage')} showValue={false} />
            )}

            {usage.isError && (
                <>
                    <Alert tone="danger" title={t('management.usageFailed')} announce />

                    <Button size="sm" variant="secondary" onClick={() => void usage.refetch()}>
                        {common('actions.retry')}
                    </Button>
                </>
            )}

            {usage.isSuccess && (
                <>
                    <StatusBadge tone={usage.data.canDelete ? 'success' : 'warning'}>
                        {usage.data.canDelete
                            ? t('management.canDelete')
                            : t('management.cannotDelete')}
                    </StatusBadge>

                    {usage.data.scenes.length === 0 ? (
                        <p className={styles.hint}>{t('management.unused')}</p>
                    ) : (
                        <>
                            <p className={styles.hint}>{t('management.usedBy')}</p>

                            <ul className={styles.referenceList}>
                                {usage.data.scenes.map(scene => (
                                    <li key={scene.id}>{scene.name}</li>
                                ))}
                            </ul>
                        </>
                    )}

                    {!usage.data.canDelete && usage.data.blockedReason !== 'AssetInUse' && (
                        <p className={styles.hint}>
                            {t(
                                `management.reasons.${
                                    usage.data.blockedReason === 'StorageInconsistent'
                                        ? 'StorageInconsistent'
                                        : usage.data.blockedReason === 'AssetNotFound'
                                          ? 'AssetNotFound'
                                          : 'unknown'
                                }`,
                            )}
                        </p>
                    )}
                </>
            )}
        </section>
    )
}
