import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { RefreshCw, ArrowRight } from 'lucide-react'

import { getStorage } from '../../api/storageApi'

import { HudPanel } from '../../components/layout/HudPanel'
import { Button } from '../../components/ui/Controls'

import { Alert, ProgressBar, StatusBadge } from '../../components/feedback/Feedback'

import { useApiErrorMessage } from '../../i18n/useApiErrorMessage'

import layout from '../../admin/layout/AdminShell.module.css'
import styles from './StorageManagementPage.module.css'

const usageCategories = [
    { key: 'originalBytes', color: 'original' },
    { key: 'thumbnailBytes', color: 'thumbnail' },
    { key: 'temporaryBytes', color: 'temporary' },
    { key: 'databaseBytes', color: 'database' },
    { key: 'otherDataBytes', color: 'other' },
] as const

function formatBytes(bytes: number, language?: string): string {
    if (!Number.isFinite(bytes) || bytes < 0) {
        return '-'
    }

    const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']

    let value = bytes
    let index = 0

    while (value >= 1024 && index < units.length - 1) {
        value /= 1024
        index++
    }

    const formatted = new Intl.NumberFormat(language, {
        maximumFractionDigits: 2,
    }).format(value)

    return `${formatted} ${units[index]}`
}

export function StorageManagementPage() {
    const { t, i18n } = useTranslation('storage')

    const { t: navigation } = useTranslation('navigation')
    const { t: common } = useTranslation('common')

    const language = i18n.resolvedLanguage
    const getErrorMessage = useApiErrorMessage()

    const storageQuery = useQuery({
        queryKey: ['storage'],
        queryFn: ({ signal }) => getStorage(signal),
        staleTime: 15_000,
        retry: false,
        refetchOnMount: 'always',
    })

    const report = storageQuery.data

    const formatSize = (bytes: number) => formatBytes(bytes, language)

    const formatNumber = (value: number) => new Intl.NumberFormat(language).format(value)

    return (
        <section className={layout.page}>
            <header className={layout.pageHeader}>
                <span className={layout.pageEyebrow}>DG // {navigation('operations')}</span>

                <h1 className={layout.pageTitle}>{t('title')}</h1>

                <p className={layout.pageDescription}>{t('description')}</p>
            </header>

            <div className={styles.toolbar}>
                <span className={styles.lastChecked}>
                    {report &&
                        `${t('lastChecked')}: ${new Date(report.checkedAt).toLocaleString(
                            language,
                        )}`}
                </span>

                <Button
                    variant="secondary"
                    size="sm"
                    disabled={storageQuery.isFetching}
                    onClick={() => void storageQuery.refetch()}
                >
                    <RefreshCw size={16} aria-hidden="true" />

                    {common('actions.refresh')}
                </Button>
            </div>

            {storageQuery.isPending && <ProgressBar label={t('loading')} showValue={false} />}

            {storageQuery.isError && (
                <Alert tone="danger" title={t('failed')} announce>
                    <p>{getErrorMessage(storageQuery.error)}</p>

                    <Button
                        variant="secondary"
                        onClick={() => void storageQuery.refetch()}
                        disabled={storageQuery.isFetching}
                    >
                        {common('actions.retry')}
                    </Button>
                </Alert>
            )}

            {report && (
                <>
                    {report.disk.status === 'Warning' && (
                        <Alert tone="warning" title={t('warnings.lowStorage')} announce>
                            {t('warnings.lowStorageDescription')}
                        </Alert>
                    )}

                    {report.disk.status === 'Critical' && (
                        <Alert tone="danger" title={t('warnings.criticalStorage')} announce>
                            {t('warnings.criticalStorageDescription')}
                        </Alert>
                    )}

                    <HudPanel
                        title={t('disk.title')}
                        accent="secondary"
                        animateIn={false}
                        actions={
                            <StatusBadge
                                tone={
                                    report.disk.status === 'Healthy'
                                        ? 'success'
                                        : report.disk.status === 'Warning'
                                          ? 'warning'
                                          : 'danger'
                                }
                            >
                                {t(`status.${report.disk.status}`)}
                            </StatusBadge>
                        }
                    >
                        <div className={styles.metrics}>
                            <div className={styles.metric}>
                                <span className={styles.metricLabel}>{t('disk.total')}</span>

                                <strong className={styles.metricValue}>
                                    {formatSize(report.disk.totalBytes)}
                                </strong>
                            </div>

                            <div className={styles.metric}>
                                <span className={styles.metricLabel}>{t('disk.used')}</span>

                                <strong className={styles.metricValue}>
                                    {formatSize(report.disk.usedBytes)}
                                </strong>
                            </div>

                            <div className={styles.metric}>
                                <span className={styles.metricLabel}>{t('disk.available')}</span>

                                <strong
                                    className={[
                                        styles.metricValue,
                                        report.disk.status === 'Critical'
                                            ? styles.danger
                                            : report.disk.status === 'Warning'
                                              ? styles.warning
                                              : styles.success,
                                    ].join(' ')}
                                >
                                    {formatSize(report.disk.availableBytes)}
                                </strong>
                            </div>
                        </div>

                        <ProgressBar
                            label={t('disk.utilization')}
                            value={report.disk.usedBytes}
                            max={report.disk.totalBytes}
                        />

                        <dl className={styles.detailList}>
                            <div className={styles.detailRow}>
                                <dt>{t('disk.minimumFree')}</dt>
                                <dd>{formatSize(report.disk.minimumFreeBytes)}</dd>
                            </div>

                            <div className={styles.detailRow}>
                                <dt>{t('disk.warningThreshold')}</dt>
                                <dd>{formatSize(report.disk.lowStorageWarningBytes)}</dd>
                            </div>

                            <div className={styles.detailRow}>
                                <dt>{t('disk.temporaryAvailable')}</dt>
                                <dd>{formatSize(report.disk.uploadTemporaryAvailableBytes)}</dd>
                            </div>
                        </dl>
                    </HudPanel>

                    <HudPanel title={t('usage.title')} accent="primary" animateIn={false}>
                        <div className={styles.usageSummary}>
                            <div>
                                <span className={styles.metricLabel}>{t('usage.totalBytes')}</span>

                                <strong className={styles.totalUsage}>
                                    {formatSize(report.usage.totalBytes)}
                                </strong>
                            </div>

                            <div>
                                <span className={styles.metricLabel}>{t('usage.assetCount')}</span>

                                <strong className={styles.metricValue}>
                                    {formatNumber(report.usage.assetCount)}
                                </strong>
                            </div>
                        </div>

                        {report.usage.totalBytes > 0 && (
                            <div className={styles.usageBar} aria-hidden="true">
                                {usageCategories.map(category => {
                                    const bytes = report.usage[category.key]

                                    if (bytes <= 0) {
                                        return null
                                    }

                                    return (
                                        <div
                                            key={category.key}
                                            className={styles.usageSegment}
                                            data-category={category.color}
                                            style={{ flexGrow: bytes }}
                                        />
                                    )
                                })}
                            </div>
                        )}

                        <dl className={styles.detailList}>
                            {usageCategories.map(category => (
                                <div key={category.key} className={styles.detailRow}>
                                    <dt className={styles.usageLabel}>
                                        <span
                                            className={styles.legendDot}
                                            data-category={category.color}
                                            aria-hidden="true"
                                        />

                                        {t(`usage.${category.key}`)}
                                    </dt>

                                    <dd>{formatSize(report.usage[category.key])}</dd>
                                </div>
                            ))}
                        </dl>
                    </HudPanel>

                    <HudPanel
                        title={t('integrity.title')}
                        accent="secondary"
                        animateIn={false}
                        actions={
                            <StatusBadge
                                tone={report.integrity.isConsistent ? 'success' : 'warning'}
                            >
                                {report.integrity.isConsistent
                                    ? t('integrity.healthy')
                                    : t('integrity.unhealthy')}
                            </StatusBadge>
                        }
                    >
                        {report.integrity.isConsistent ? (
                            <Alert tone="success" title={t('integrity.noIssues')} />
                        ) : (
                            <>
                                <Alert
                                    tone="warning"
                                    title={t('integrity.issues', {
                                        count: report.integrity.issueCount,
                                    })}
                                />

                                <ul className={styles.issueList}>
                                    {report.integrity.issues.map((issue, index) => (
                                        <li
                                            key={`${issue.code}-${issue.entry}-${index}`}
                                            className={styles.issue}
                                        >
                                            <strong>{issue.code}</strong>

                                            <code>{issue.entry}</code>

                                            <p>{issue.message}</p>
                                        </li>
                                    ))}
                                </ul>

                                {report.integrity.issueCount > report.integrity.issues.length && (
                                    <p className={styles.description}>
                                        {t('integrity.truncated', {
                                            shown: report.integrity.issues.length,
                                            total: report.integrity.issueCount,
                                        })}
                                    </p>
                                )}
                            </>
                        )}
                    </HudPanel>

                    <HudPanel title={t('maintenance.title')} accent="primary" animateIn={false}>
                        <StatusBadge tone={report.disk.canAcceptUpload ? 'success' : 'danger'}>
                            {report.disk.canAcceptUpload
                                ? t('maintenance.uploadAvailable')
                                : t('maintenance.uploadBlocked')}
                        </StatusBadge>

                        <p className={styles.description}>{t('maintenance.description')}</p>

                        <Link to="/admin/assets" className={styles.actionLink}>
                            {t('maintenance.openLibrary')}

                            <ArrowRight size={18} aria-hidden="true" />
                        </Link>
                    </HudPanel>
                </>
            )}
        </section>
    )
}
