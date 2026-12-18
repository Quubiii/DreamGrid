import { useState } from 'react'
import type { FormEvent } from 'react'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import {
    assetCategories,
    updateAsset,
} from '../../../api/assetApi'

import {
    Button,
    Input,
    Select,
} from '../../../components/ui/Controls'

import {
    Alert,
    ProgressBar,
} from '../../../components/feedback/Feedback'

import type {
    Asset,
    AssetCategory,
} from '../../../types/asset'

import styles from '../AssetLibraryPage.module.css'

interface AssetMetadataEditorProps {
    asset: Asset
    onCancel: () => void
    onSaved: () => void
}

export function AssetMetadataEditor({
                                        asset,
                                        onCancel,
                                        onSaved,
                                    }: AssetMetadataEditorProps) {
    const { t } = useTranslation('assets')
    const { t: common } = useTranslation('common')

    const queryClient = useQueryClient()

    const [name, setName] = useState(asset.name)
    const [category, setCategory] =
        useState<AssetCategory>(asset.category)

    const [invalidName, setInvalidName] = useState(false)

    const update = useMutation({
        mutationFn: () =>
            updateAsset(asset.id, {
                name: name.trim(),
                category,
            }),

        retry: false,

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ['assets'],
            })

            onSaved()
        },
    })

    const hasChanges =
        name.trim() !== asset.name ||
        category !== asset.category

    function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault()

        if (update.isPending || !hasChanges) {
            return
        }

        if (!name.trim() || name.trim().length > 120) {
            setInvalidName(true)
            return
        }

        setInvalidName(false)
        update.mutate()
    }

    return (
        <form
            className={styles.metadataEditor}
            onSubmit={handleSubmit}
        >
            <label className={styles.field}>
                <span>{t('upload.name')}</span>

                <Input
                    value={name}
                    maxLength={120}
                    disabled={update.isPending}
                    aria-invalid={invalidName}
                    onChange={event => {
                        setName(event.target.value)
                        setInvalidName(false)
                    }}
                />
            </label>

            <label className={styles.field}>
                <span>{t('filters.category')}</span>

                <Select
                    value={category}
                    disabled={update.isPending}
                    onChange={event => {
                        setCategory(
                            event.target.value as AssetCategory,
                        )
                    }}
                >
                    {assetCategories.map(item => (
                        <option key={item} value={item}>
                            {t(`categories.${item}`)}
                        </option>
                    ))}
                </Select>
            </label>

            {invalidName && (
                <Alert
                    tone="danger"
                    title={t('upload.invalidName')}
                    announce
                />
            )}

            {update.isError && (
                <Alert
                    tone="danger"
                    title={t('management.saveFailed')}
                    announce
                />
            )}

            {update.isPending && (
                <ProgressBar
                    label={t('management.saving')}
                    showValue={false}
                />
            )}

            <div className={styles.managementActions}>
                <Button
                    variant="ghost"
                    disabled={update.isPending}
                    onClick={onCancel}
                >
                    {common('actions.cancel')}
                </Button>

                <Button
                    type="submit"
                    disabled={!hasChanges || update.isPending}
                >
                    {common('actions.save')}
                </Button>
            </div>
        </form>
    )
}