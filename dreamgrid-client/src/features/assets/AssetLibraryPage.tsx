import { useLayoutEffect, useRef, useState } from 'react'

import { useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { Search, ChevronLeft, ChevronRight, RefreshCw, Images, Trash2 } from 'lucide-react'

import { AssetDeletionDialog } from './components/AssetDeletionDialog'

import type { AssetDeletionResponse } from '../../types/asset'

import { assetCategories, getAssets } from '../../api/assetApi'

import type { AssetListParams } from '../../api/assetApi'

import { Button, Checkbox, Input, Select } from '../../components/ui/Controls'

import { Alert, ProgressBar } from '../../components/feedback/Feedback'

import type { AssetCategory, AssetSort, SortDirection } from '../../types/asset'

import { AssetUploadForm } from './components/AssetUploadForm'
import { AssetCard } from './components/AssetCard'
import { AssetDetails } from './components/AssetDetails'

import { useApiErrorMessage } from '../../i18n/useApiErrorMessage'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './AssetLibraryPage.module.css'

const PAGE_SIZE = 30

const defaultParams: AssetListParams = {
    offset: 0,
    limit: PAGE_SIZE + 1,
    search: '',
    category: '',
    sort: 'createdAt',
    direction: 'desc',
    unusedOnly: false,
}

export function AssetLibraryPage() {
    const { t } = useTranslation('assets')
    const { t: navigation } = useTranslation('navigation')
    const { t: common } = useTranslation('common')

    const queryClient = useQueryClient()

    const [params, setParams] = useState(defaultParams)
    const [search, setSearch] = useState('')
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [checkedAssetIds, setCheckedAssetIds] = useState<string[]>([])

    const [deletionIds, setDeletionIds] = useState<string[] | null>(null)

    const [deletionNotice, setDeletionNotice] = useState<'completed' | 'pending' | null>(null)

    const previewRef = useRef<HTMLDivElement>(null)
    const getErrorMessage = useApiErrorMessage()

    const previewOriginRef = useRef<{
        element: HTMLButtonElement
        top: number
    } | null>(null)

    const restorePreviewOriginRef = useRef(false)

    const assetsQuery = useQuery({
        queryKey: ['assets', params],

        queryFn: ({ signal }) => getAssets(params, signal),

        staleTime: 15_000,
        retry: false,
    })

    const assets = (assetsQuery.data ?? []).slice(0, PAGE_SIZE)
    const checkedAssets = assets.filter(asset => checkedAssetIds.includes(asset.id))

    const checkedCount = checkedAssets.length

    const allAssetsChecked = assets.length > 0 && checkedCount === assets.length

    const selectedAsset = assets.find(asset => asset.id === selectedId)

    const previewAssetId = assetsQuery.isSuccess ? selectedAsset?.id : undefined

    useLayoutEffect(() => {
        if (previewAssetId && previewRef.current) {
            previewRef.current.focus({
                preventScroll: true,
            })

            previewRef.current.scrollIntoView({
                behavior: 'instant',
                block: 'start',
            })

            return
        }

        if (!restorePreviewOriginRef.current) {
            return
        }

        restorePreviewOriginRef.current = false

        const origin = previewOriginRef.current

        previewOriginRef.current = null

        if (!origin || !origin.element.isConnected) {
            return
        }

        const workspace = document.getElementById('gm-workspace')

        const delta = origin.element.getBoundingClientRect().top - origin.top

        const workspaceScrollable =
            workspace && ['auto', 'scroll'].includes(window.getComputedStyle(workspace).overflowY)

        if (workspaceScrollable && workspace) {
            workspace.scrollBy({
                top: delta,
                behavior: 'instant',
            })
        } else {
            window.scrollBy({
                top: delta,
                behavior: 'instant',
            })
        }

        origin.element.focus({
            preventScroll: true,
        })
    }, [previewAssetId])

    const hasNextPage = (assetsQuery.data?.length ?? 0) > PAGE_SIZE

    const currentPage = Math.floor(params.offset / PAGE_SIZE) + 1

    function updateFilters(changes: Partial<AssetListParams>) {
        setParams(previous => ({
            ...previous,
            ...changes,
            offset: 0,
        }))

        setSelectedId(null)
        setCheckedAssetIds([])
        setDeletionNotice(null)
    }

    function changePage(offset: number) {
        setParams(previous => ({
            ...previous,
            offset: Math.max(0, offset),
        }))

        setSelectedId(null)
        setCheckedAssetIds([])
        setDeletionNotice(null)
    }

    function handleUploaded() {
        setSearch('')
        setParams(defaultParams)
        setSelectedId(null)

        void queryClient.invalidateQueries({
            queryKey: ['assets'],
        })

        void queryClient.invalidateQueries({
            queryKey: ['storage'],
        })

        setCheckedAssetIds([])
        setDeletionNotice(null)
    }

    function closePreview() {
        restorePreviewOriginRef.current = true
        setSelectedId(null)
    }

    function openPreview(assetId: string, trigger: HTMLButtonElement) {
        if (selectedId === assetId) {
            closePreview()
            return
        }

        restorePreviewOriginRef.current = false

        previewOriginRef.current = {
            element: trigger,
            top: trigger.getBoundingClientRect().top,
        }

        setSelectedId(assetId)
    }

    function toggleAssetSelection(id: string, checked: boolean) {
        setCheckedAssetIds(previous => {
            if (checked) {
                return previous.includes(id) ? previous : [...previous, id]
            }

            return previous.filter(item => item !== id)
        })

        setDeletionNotice(null)
    }

    function toggleAllAssets(checked: boolean) {
        setCheckedAssetIds(checked ? assets.map(asset => asset.id) : [])

        setDeletionNotice(null)
    }

    function openDeletionDialog() {
        if (!assetsQuery.isSuccess || checkedCount === 0) {
            return
        }

        setDeletionNotice(null)

        setDeletionIds(checkedAssets.map(asset => asset.id))
    }

    function handleAssetsDeleted(result: AssetDeletionResponse) {
        setDeletionIds(null)
        setCheckedAssetIds([])
        setSelectedId(null)

        setDeletionNotice(result.completed ? 'completed' : 'pending')

        setParams(previous => ({
            ...previous,
            offset: 0,
        }))

        void queryClient.invalidateQueries({
            queryKey: ['assets'],
        })

        void queryClient.invalidateQueries({
            queryKey: ['storage'],
        })
    }

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{t('title')}</h1>

                <p className={layout.pageDescription}>{t('description')}</p>
            </header>

            <AssetUploadForm onUploaded={handleUploaded} />

            <div className={styles.filters}>
                <form
                    className={styles.searchForm}
                    onSubmit={event => {
                        event.preventDefault()

                        updateFilters({
                            search: search.trim(),
                        })
                    }}
                >
                    <label className={styles.field}>
                        <span>{t('filters.search')}</span>

                        <Input
                            type="search"
                            value={search}
                            maxLength={120}
                            onChange={event => {
                                setSearch(event.target.value)

                                if (!event.target.value) {
                                    updateFilters({
                                        search: '',
                                    })
                                }
                            }}
                        />
                    </label>

                    <Button type="submit" variant="secondary">
                        <Search size={18} aria-hidden="true" />

                        {t('filters.applySearch')}
                    </Button>
                </form>

                <label className={styles.field}>
                    <span>{t('filters.category')}</span>

                    <Select
                        value={params.category}
                        onChange={event => {
                            updateFilters({
                                category: event.target.value as AssetCategory | '',
                            })
                        }}
                    >
                        <option value="">{t('filters.allCategories')}</option>

                        {assetCategories.map(category => (
                            <option key={category} value={category}>
                                {t(`categories.${category}`)}
                            </option>
                        ))}
                    </Select>
                </label>

                <label className={styles.field}>
                    <span>{t('filters.sort')}</span>

                    <Select
                        value={params.sort}
                        onChange={event => {
                            updateFilters({
                                sort: event.target.value as AssetSort,
                            })
                        }}
                    >
                        <option value="createdAt">{t('filters.createdAt')}</option>

                        <option value="name">{t('filters.name')}</option>

                        <option value="size">{t('filters.size')}</option>
                    </Select>
                </label>

                <label className={styles.field}>
                    <span>{t('filters.sort')}</span>

                    <Select
                        value={params.direction}
                        onChange={event => {
                            updateFilters({
                                direction: event.target.value as SortDirection,
                            })
                        }}
                    >
                        <option value="desc">{t('filters.desc')}</option>

                        <option value="asc">{t('filters.asc')}</option>
                    </Select>
                </label>
            </div>

            <div className={styles.galleryToolbar}>
                <Checkbox
                    checked={params.unusedOnly}
                    onChange={event => {
                        updateFilters({
                            unusedOnly: event.target.checked,
                        })
                    }}
                >
                    {t('filters.unusedOnly')}
                </Checkbox>

                <Button
                    variant="ghost"
                    size="sm"
                    disabled={assetsQuery.isFetching}
                    onClick={() => {
                        void assetsQuery.refetch()
                    }}
                >
                    <RefreshCw size={16} aria-hidden="true" />

                    {common('actions.refresh')}
                </Button>
            </div>

            {assetsQuery.isSuccess && assets.length > 0 && (
                <div className={styles.selectionToolbar}>
                    <Checkbox
                        checked={allAssetsChecked}
                        onChange={event => {
                            toggleAllAssets(event.target.checked)
                        }}
                    >
                        {t('management.selectAll')}
                    </Checkbox>

                    <span className={styles.selectionCount}>
                        {t('management.selectedCount', {
                            count: checkedCount,
                        })}
                    </span>

                    {checkedCount > 0 && (
                        <div className={styles.selectionActions}>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setCheckedAssetIds([])
                                }}
                            >
                                {t('management.clearSelection')}
                            </Button>

                            <Button
                                variant="danger"
                                size="sm"
                                disabled={assetsQuery.isFetching}
                                onClick={openDeletionDialog}
                            >
                                <Trash2 size={16} aria-hidden="true" />

                                {t('management.deleteSelected')}
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {deletionNotice && (
                <Alert
                    tone={deletionNotice === 'completed' ? 'success' : 'warning'}
                    title={
                        deletionNotice === 'completed'
                            ? t('management.deleted')
                            : t('management.deletionPending')
                    }
                    announce
                />
            )}

            {assetsQuery.isPending && (
                <ProgressBar label={t('gallery.loading')} showValue={false} />
            )}

            {assetsQuery.isError && (
                <Alert tone="danger" title={t('gallery.failed')} announce>
                    <p>{getErrorMessage(assetsQuery.error)}</p>

                    <Button
                        variant="secondary"
                        onClick={() => {
                            void assetsQuery.refetch()
                        }}
                    >
                        {common('actions.retry')}
                    </Button>
                </Alert>
            )}

            {assetsQuery.isSuccess && (
                <>
                    {selectedAsset && (
                        <div
                            ref={previewRef}
                            className={styles.previewAnchor}
                            tabIndex={-1}
                            role="region"
                            aria-label={t('details.title')}
                        >
                            <AssetDetails
                                key={selectedAsset.id}
                                asset={selectedAsset}
                                onClose={closePreview}
                            />
                        </div>
                    )}

                    {assets.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Images size={48} aria-hidden="true" />

                            <p>{t('gallery.empty')}</p>
                        </div>
                    ) : (
                        <div className={styles.gallery}>
                            {assets.map(asset => (
                                <AssetCard
                                    key={asset.id}
                                    asset={asset}
                                    selected={selectedId === asset.id}
                                    checked={checkedAssetIds.includes(asset.id)}
                                    onCheckedChange={checked => {
                                        toggleAssetSelection(asset.id, checked)
                                    }}
                                    onPreview={trigger => {
                                        openPreview(asset.id, trigger)
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            <nav className={styles.pagination} aria-label={t('gallery.title')}>
                <Button
                    variant="secondary"
                    size="sm"
                    disabled={params.offset === 0 || assetsQuery.isFetching}
                    onClick={() => {
                        changePage(params.offset - PAGE_SIZE)
                    }}
                >
                    <ChevronLeft size={18} aria-hidden="true" />

                    {t('gallery.previous')}
                </Button>

                <span className={styles.pageNumber}>
                    {t('gallery.page', {
                        page: currentPage,
                    })}
                </span>

                <Button
                    variant="secondary"
                    size="sm"
                    disabled={!hasNextPage || assetsQuery.isFetching || assetsQuery.isError}
                    onClick={() => {
                        changePage(params.offset + PAGE_SIZE)
                    }}
                >
                    {t('gallery.next')}

                    <ChevronRight size={18} aria-hidden="true" />
                </Button>
            </nav>
            {deletionIds && (
                <AssetDeletionDialog
                    assetIds={deletionIds}
                    onClose={() => {
                        setDeletionIds(null)
                    }}
                    onDeleted={handleAssetsDeleted}
                />
            )}
        </section>
    )
}
