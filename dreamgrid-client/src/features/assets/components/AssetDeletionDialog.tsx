import { useEffect, useRef } from 'react'

import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { deleteAssets, previewAssetDeletion } from '../../../api/assetApi'

import { ApiError } from '../../../api/httpClient'

import { Alert, ProgressBar, StatusBadge } from '../../../components/feedback/Feedback'

import { Button } from '../../../components/ui/Controls'

import type { AssetDeletionResponse } from '../../../types/asset'

import styles from '../AssetLibraryPage.module.css'

interface AssetDeletionDialogProps {
    assetIds: string[]
    onClose: () => void
    onDeleted: (result: AssetDeletionResponse) => void
}

function resolveBlockedReason(reason: string | null) {
    switch (reason) {
        case 'AssetInUse':
        case 'AssetNotFound':
        case 'StorageInconsistent':
            return reason

        default:
            return 'unknown'
    }
}

export function AssetDeletionDialog({ assetIds, onClose, onDeleted }: AssetDeletionDialogProps) {
    const { t, i18n } = useTranslation('assets')
    const { t: common } = useTranslation('common')

    const dialogRef = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current

        if (!dialog) {
            return
        }

        dialog.showModal()

        return () => {
            dialog.close()
        }
    }, [])

    const preview = useQuery({
        queryKey: ['assets', 'deletion-preview', assetIds],

        queryFn: ({ signal }) => previewAssetDeletion(assetIds, signal),

        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: false,
        retry: false,
    })

    const deletion = useMutation({
        mutationFn: async () => {
            const result = await deleteAssets(assetIds)

            if (!result.accepted) {
                throw new Error('Deletion was not accepted.')
            }

            return result
        },

        retry: false,

        onSuccess: result => {
            onDeleted(result)
        },
    })

    const canConfirm =
        preview.isSuccess &&
        !preview.isFetching &&
        preview.data.canDelete &&
        !deletion.isPending &&
        !deletion.isError &&
        !deletion.isSuccess

    const isConflict =
        deletion.error instanceof ApiError && [404, 409].includes(deletion.error.status)

    const formattedSpace = new Intl.NumberFormat(i18n.resolvedLanguage, {
        maximumFractionDigits: 2,
    }).format((preview.data?.estimatedRecoverableBytes ?? 0) / (1024 * 1024))

    function recheck() {
        deletion.reset()
        void preview.refetch()
    }

    return (
        <dialog
            ref={dialogRef}
            className={styles.deletionDialog}
            aria-labelledby="asset-deletion-title"
            onCancel={event => {
                event.preventDefault()

                if (!deletion.isPending) {
                    onClose()
                }
            }}
        >
            <div className={styles.deletionContent}>
                <h2 id="asset-deletion-title" className={styles.deletionTitle}>
                    {t('management.deletionTitle')}
                </h2>

                {preview.isFetching && (
                    <ProgressBar label={t('management.deletionChecking')} showValue={false} />
                )}

                {preview.isError && (
                    <Alert tone="danger" title={t('management.deletionPreviewFailed')} announce />
                )}

                {preview.isSuccess && !preview.isFetching && (
                    <>
                        <ul className={styles.deletionList}>
                            {preview.data.assets.map(asset => (
                                <li key={asset.id} className={styles.deletionItem}>
                                    <div className={styles.deletionItemHeader}>
                                        <strong>{asset.name ?? asset.id}</strong>

                                        <StatusBadge tone={asset.canDelete ? 'success' : 'danger'}>
                                            {asset.canDelete
                                                ? t('management.canDelete')
                                                : t('management.cannotDelete')}
                                        </StatusBadge>
                                    </div>

                                    {!asset.canDelete && (
                                        <p className={styles.hint}>
                                            {t(
                                                `management.reasons.${resolveBlockedReason(asset.blockedReason)}`,
                                            )}
                                        </p>
                                    )}

                                    {asset.scenes.length > 0 && (
                                        <ul className={styles.referenceList}>
                                            {asset.scenes.map(scene => (
                                                <li key={scene.id}>{scene.name}</li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            ))}
                        </ul>

                        {preview.data.canDelete ? (
                            <>
                                <div className={styles.recoverableSpace}>
                                    <span>{t('management.recoverableSpace')}</span>

                                    <strong>{formattedSpace} MiB</strong>
                                </div>

                                <Alert tone="warning" title={t('management.irreversible')} />
                            </>
                        ) : (
                            <Alert tone="danger" title={t('management.batchBlocked')} />
                        )}
                    </>
                )}

                {deletion.isPending && (
                    <ProgressBar label={t('management.deleting')} showValue={false} />
                )}

                {deletion.isError && (
                    <Alert
                        tone="danger"
                        title={
                            isConflict
                                ? t('management.deletionConflict')
                                : t('management.deleteFailed')
                        }
                        announce
                    />
                )}

                <div className={styles.managementActions}>
                    <Button variant="ghost" disabled={deletion.isPending} onClick={onClose}>
                        {common('actions.cancel')}
                    </Button>

                    {(preview.isError || deletion.isError) && (
                        <Button
                            variant="secondary"
                            disabled={preview.isFetching || deletion.isPending}
                            onClick={recheck}
                        >
                            {t('management.recheck')}
                        </Button>
                    )}

                    <Button
                        variant="danger"
                        disabled={!canConfirm}
                        onClick={() => {
                            if (canConfirm) {
                                deletion.mutate()
                            }
                        }}
                    >
                        {t('management.confirmDelete')}
                    </Button>
                </div>
            </div>
        </dialog>
    )
}
