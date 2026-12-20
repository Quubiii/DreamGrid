import { useState } from 'react'

import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { getAssets, getAsset, getAssetThumbnailUrl } from '../../../api/assetApi'

import type { AssetListParams } from '../../../api/assetApi'

import { Button, Input, Select } from '../../../components/ui/Controls'

import { Alert, ProgressBar } from '../../../components/feedback/Feedback'

import styles from './AssetPicker.module.css'

interface AssetPickerProps {
    value: string | null
    onChange: (value: string | null) => void
    allowEmpty?: boolean
    disabled?: boolean
}

const PAGE_SIZE = 30

export function AssetPicker({
    value,
    onChange,
    allowEmpty = false,
    disabled = false,
}: AssetPickerProps) {
    const { t } = useTranslation('scenes')
    const { t: assets } = useTranslation('assets')
    const { t: common } = useTranslation('common')

    const [search, setSearch] = useState('')
    const [offset, setOffset] = useState(0)

    const params: AssetListParams = {
        offset,
        limit: PAGE_SIZE + 1,
        search: search.trim(),
        category: '',
        sort: 'name',
        direction: 'asc',
        unusedOnly: false,
    }

    const library = useQuery({
        queryKey: ['assets', params],
        queryFn: ({ signal }) => getAssets(params, signal),
        retry: false,
        staleTime: 15_000,
    })

    const selected = useQuery({
        queryKey: ['assets', 'detail', value],
        queryFn: ({ signal }) => getAsset(value ?? '', signal),
        enabled: value !== null,
        retry: false,
    })

    const items = (library.data ?? []).slice(0, PAGE_SIZE)

    const selectedOutsidePage = value !== null && !items.some(asset => asset.id === value)

    return (
        <fieldset className={styles.picker} disabled={disabled}>
            <legend>{t('asset')}</legend>

            <Input
                type="search"
                aria-label={t('searchAssets')}
                placeholder={t('searchAssets')}
                maxLength={120}
                value={search}
                onChange={event => {
                    setSearch(event.target.value)
                    setOffset(0)
                }}
            />

            {library.isPending && (
                <ProgressBar label={assets('gallery.loading')} showValue={false} />
            )}

            {library.isError && (
                <Alert tone="danger" title={assets('gallery.failed')} announce>
                    <Button variant="secondary" size="sm" onClick={() => void library.refetch()}>
                        {common('actions.retry')}
                    </Button>
                </Alert>
            )}

            <Select
                aria-label={t('selectAsset')}
                value={value ?? ''}
                onChange={event => {
                    onChange(event.target.value || null)
                }}
            >
                <option value="" disabled={!allowEmpty}>
                    {allowEmpty ? t('noAsset') : t('selectAsset')}
                </option>

                {selectedOutsidePage && value && (
                    <option value={value}>{selected.data?.name ?? value}</option>
                )}

                {items.map(asset => (
                    <option key={asset.id} value={asset.id}>
                        {asset.name}
                    </option>
                ))}
            </Select>

            {library.isSuccess && items.length === 0 && (
                <span className={styles.hint}>{assets('gallery.empty')}</span>
            )}

            <div className={styles.pagination}>
                <Button
                    size="sm"
                    variant="ghost"
                    disabled={offset === 0 || library.isFetching}
                    onClick={() => {
                        setOffset(previous => Math.max(0, previous - PAGE_SIZE))
                    }}
                >
                    {assets('gallery.previous')}
                </Button>

                <span>
                    {assets('gallery.page', {
                        page: Math.floor(offset / PAGE_SIZE) + 1,
                    })}
                </span>

                <Button
                    size="sm"
                    variant="ghost"
                    disabled={
                        library.isFetching ||
                        library.isError ||
                        (library.data?.length ?? 0) <= PAGE_SIZE
                    }
                    onClick={() => {
                        setOffset(previous => previous + PAGE_SIZE)
                    }}
                >
                    {assets('gallery.next')}
                </Button>
            </div>

            {value && selected.isSuccess && (
                <div className={styles.selected}>
                    <img
                        src={getAssetThumbnailUrl(value)}
                        alt={selected.data.name}
                        decoding="async"
                    />

                    <div className={styles.metadata}>
                        <strong>{selected.data.name}</strong>

                        <span>{assets(`categories.${selected.data.category}`)}</span>

                        <span>
                            {selected.data.width} × {selected.data.height} px
                        </span>
                    </div>
                </div>
            )}

            {value && selected.isError && <Alert tone="danger" title={assets('gallery.failed')} />}
        </fieldset>
    )
}
