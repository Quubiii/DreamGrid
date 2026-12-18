import { useLayoutEffect, useRef, useState } from 'react'

import { useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { Search, ChevronLeft, ChevronRight, RefreshCw, Images } from 'lucide-react'

import { assetCategories, getAssets } from '../../api/assetApi'

import type { AssetListParams } from '../../api/assetApi'

import { Button, Checkbox, Input, Select } from '../../components/ui/Controls'

import { Alert, ProgressBar } from '../../components/feedback/Feedback'

import type { AssetCategory, AssetSort, SortDirection } from '../../types/asset'

import { AssetUploadForm } from './components/AssetUploadForm'
import { AssetCard } from './components/AssetCard'
import { AssetDetails } from './components/AssetDetails'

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

    const previewRef = useRef<HTMLDivElement>(null)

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
    }

    function changePage(offset: number) {
        setParams(previous => ({
            ...previous,
            offset: Math.max(0, offset),
        }))

        setSelectedId(null)
    }

    function handleUploaded() {
        setSearch('')
        setParams(defaultParams)
        setSelectedId(null)

        void queryClient.invalidateQueries({
            queryKey: ['assets'],
        })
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

            {assetsQuery.isPending && (
                <ProgressBar label={t('gallery.loading')} showValue={false} />
            )}

            {assetsQuery.isError && (
                <Alert tone="danger" title={t('gallery.failed')} announce>
                    <p>{assetsQuery.error.message}</p>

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
                            <AssetDetails asset={selectedAsset} onClose={closePreview} />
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
        </section>
    )
}
