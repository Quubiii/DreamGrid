import { useTranslation } from 'react-i18next'

import { X, Download } from 'lucide-react'

import { getAssetImageUrl, getAssetDownloadUrl } from '../../../api/assetApi'

import { Button } from '../../../components/ui/Controls'
import { HudPanel } from '../../../components/layout/HudPanel'

import type { Asset } from '../../../types/asset'

import styles from '../AssetLibraryPage.module.css'

import { useState } from 'react'

import { Alert } from '../../../components/feedback/Feedback'

import { AssetMetadataEditor } from './AssetMetadataEditor'
import { AssetUsage } from './AssetUsage'

interface AssetDetailsProps {
    asset: Asset
    onClose: () => void
}

export function AssetDetails({ asset, onClose }: AssetDetailsProps) {
    const { t, i18n } = useTranslation('assets')
    const { t: common } = useTranslation('common')
    const [isEditing, setIsEditing] = useState(false)
    const [metadataSaved, setMetadataSaved] = useState(false)

    const size = new Intl.NumberFormat(i18n.resolvedLanguage, {
        maximumFractionDigits: 2,
    }).format(asset.fileSize / (1024 * 1024))

    const createdAt = new Intl.DateTimeFormat(i18n.resolvedLanguage, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(asset.createdAt))

    const metadata = [
        {
            label: t('details.originalFile'),
            value: asset.originalFileName,
        },
        {
            label: t('filters.category'),
            value: t(`categories.${asset.category}`),
        },
        {
            label: t('details.dimensions'),
            value: `${asset.width} × ${asset.height} px`,
        },
        {
            label: t('details.format'),
            value: asset.contentType,
        },
        {
            label: t('details.fileSize'),
            value: `${size} MiB`,
        },
        {
            label: t('details.createdAt'),
            value: createdAt,
        },
    ]

    return (
        <HudPanel
            title={asset.name}
            subtitle={t('details.title')}
            accent="secondary"
            animateIn={false}
            actions={
                <Button variant="ghost" size="sm" onClick={onClose}>
                    <X size={16} aria-hidden="true" />

                    {common('actions.close')}
                </Button>
            }
        >
            <div className={styles.detailsGrid}>
                <img
                    src={getAssetImageUrl(asset.id)}
                    alt={asset.name}
                    className={styles.originalImage}
                    decoding="async"
                />

                <div className={styles.detailsContent}>
                    <dl className={styles.detailsList}>
                        {metadata.map(item => (
                            <div key={item.label} className={styles.detailsRow}>
                                <dt>{item.label}</dt>

                                <dd>{item.value}</dd>
                            </div>
                        ))}
                    </dl>

                    {isEditing ? (
                        <AssetMetadataEditor
                            asset={asset}
                            onCancel={() => {
                                setIsEditing(false)
                            }}
                            onSaved={() => {
                                setIsEditing(false)
                                setMetadataSaved(true)
                            }}
                        />
                    ) : (
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setMetadataSaved(false)
                                setIsEditing(true)
                            }}
                        >
                            {t('management.edit')}
                        </Button>
                    )}

                    {metadataSaved && (
                        <Alert tone="success" title={t('management.saved')} announce />
                    )}

                    <AssetUsage assetId={asset.id} />

                    <a
                        href={getAssetDownloadUrl(asset.id)}
                        className={styles.downloadLink}
                        download
                    >
                        <Download size={18} aria-hidden="true" />

                        {t('details.download')}
                    </a>
                </div>
            </div>
        </HudPanel>
    )
}
