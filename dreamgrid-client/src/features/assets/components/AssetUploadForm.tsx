import { useRef, useState } from 'react'
import type { FormEvent } from 'react'

import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import { Upload } from 'lucide-react'

import { assetCategories, MAX_ASSET_FILE_SIZE, uploadAsset } from '../../../api/assetApi'

import { Button, Input, Select } from '../../../components/ui/Controls'

import { Alert, ProgressBar } from '../../../components/feedback/Feedback'

import { HudPanel } from '../../../components/layout/HudPanel'

import type { AssetCategory } from '../../../types/asset'

import { useApiErrorMessage } from '../../../i18n/useApiErrorMessage'

import styles from '../AssetLibraryPage.module.css'

interface AssetUploadFormProps {
    onUploaded: () => void
}

type ValidationError = 'upload.invalidFile' | 'upload.fileTooLarge' | 'upload.invalidName'

const supportedImageTypes = ['image/png', 'image/jpeg', 'image/webp']

export function AssetUploadForm({ onUploaded }: AssetUploadFormProps) {
    const { t } = useTranslation('assets')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [file, setFile] = useState<File | null>(null)
    const [name, setName] = useState('')
    const [category, setCategory] = useState<AssetCategory>('Battlemap')

    const [validationError, setValidationError] = useState<ValidationError | null>(null)

    const getErrorMessage = useApiErrorMessage()

    const upload = useMutation({
        mutationFn: uploadAsset,
        retry: false,

        onSuccess: () => {
            setFile(null)
            setName('')
            setValidationError(null)

            onUploaded()
        },
    })

    function selectFile(selectedFile: File | null) {
        setFile(selectedFile)
        setValidationError(null)

        upload.reset()

        if (selectedFile && !name.trim()) {
            const suggestedName = selectedFile.name.replace(/\.[^.]+$/, '')

            setName(suggestedName.slice(0, 120))
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        if (upload.isPending) {
            return
        }

        setValidationError(null)
        upload.reset()

        if (
            !file ||
            file.size === 0 ||
            file.name.length > 255 ||
            !supportedImageTypes.includes(file.type)
        ) {
            setValidationError('upload.invalidFile')
            return
        }

        if (file.size > MAX_ASSET_FILE_SIZE) {
            setValidationError('upload.fileTooLarge')
            return
        }

        if (!name.trim() || name.trim().length > 120) {
            setValidationError('upload.invalidName')
            return
        }

        const form = event.currentTarget

        upload.mutate(
            {
                file,
                name: name.trim(),
                category,
            },
            {
                onSuccess: () => form.reset(),
            },
        )
    }

    return (
        <HudPanel title={t('upload.title')} accent="primary" animateIn={false}>
            <form className={styles.uploadForm} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <span>{t('upload.file')}</span>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                        disabled={upload.isPending}
                        hidden
                        onChange={event => {
                            selectFile(event.target.files?.[0] ?? null)
                        }}
                    />

                    <div className={styles.filePicker}>
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={upload.isPending}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {t('upload.chooseFile')}
                        </Button>

                        <span className={styles.fileName} title={file?.name} aria-live="polite">
                            {file?.name ?? t('upload.noFileSelected')}
                        </span>
                    </div>

                    <small className={styles.hint}>{t('upload.hint')}</small>
                </div>

                <label className={styles.field}>
                    <span>{t('upload.name')}</span>

                    <Input
                        value={name}
                        maxLength={120}
                        disabled={upload.isPending}
                        onChange={event => {
                            setName(event.target.value)
                            setValidationError(null)
                        }}
                    />
                </label>

                <label className={styles.field}>
                    <span>{t('filters.category')}</span>

                    <Select
                        value={category}
                        disabled={upload.isPending}
                        onChange={event => {
                            setCategory(event.target.value as AssetCategory)
                        }}
                    >
                        {assetCategories.map(item => (
                            <option key={item} value={item}>
                                {t(`categories.${item}`)}
                            </option>
                        ))}
                    </Select>
                </label>

                <Button type="submit" disabled={!file || upload.isPending}>
                    <Upload size={18} aria-hidden="true" />

                    {upload.isPending ? t('upload.uploading') : t('upload.submit')}
                </Button>
            </form>

            {upload.isPending && <ProgressBar label={t('upload.uploading')} showValue={false} />}

            {validationError && <Alert tone="danger" title={t(validationError)} announce />}

            {upload.isError && (
                <Alert tone="danger" title={t('upload.failed')} announce>
                    {getErrorMessage(upload.error)}
                </Alert>
            )}

            {upload.isSuccess && <Alert tone="success" title={t('upload.success')} announce />}
        </HudPanel>
    )
}
