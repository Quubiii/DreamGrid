import { useTranslation } from 'react-i18next'

import { Eye } from 'lucide-react'

import { getAssetThumbnailUrl } from '../../../api/assetApi'

import { Button } from '../../../components/ui/Controls'

import type { Asset } from '../../../types/asset'

import styles from '../AssetLibraryPage.module.css'

interface AssetCardProps {
    asset: Asset
    selected: boolean
    onPreview: (trigger: HTMLButtonElement) => void
}

export function AssetCard({ asset, selected, onPreview }: AssetCardProps) {
    const { t, i18n } = useTranslation('assets')

    const formattedSize = new Intl.NumberFormat(i18n.resolvedLanguage, {
        maximumFractionDigits: 2,
    }).format(asset.fileSize / (1024 * 1024))

    return (
        <article className={styles.assetCard} data-selected={selected}>
            <button
                type="button"
                className={styles.thumbnailButton}
                aria-label={`${t('gallery.preview')}: ${asset.name}`}
                onClick={event => onPreview(event.currentTarget)}
            >
                <img
                    src={getAssetThumbnailUrl(asset.id)}
                    alt={asset.name}
                    className={styles.thumbnail}
                    loading="lazy"
                    decoding="async"
                />
            </button>

            <div className={styles.assetBody}>
                <span className={styles.category}>{t(`categories.${asset.category}`)}</span>

                <h3 className={styles.assetName} title={asset.name}>
                    {asset.name}
                </h3>

                <div className={styles.metadata}>
                    <span>
                        {asset.width} × {asset.height} px
                    </span>

                    <span>{formattedSize} MiB</span>
                </div>

                <Button
                    variant="secondary"
                    size="sm"
                    onClick={event => onPreview(event.currentTarget)}
                >
                    <Eye size={16} aria-hidden="true" />

                    {t('gallery.preview')}
                </Button>
            </div>
        </article>
    )
}
