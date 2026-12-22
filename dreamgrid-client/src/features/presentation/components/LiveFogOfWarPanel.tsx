import { Eye, EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button, Select } from '../../../components/ui/Controls'
import { HudPanel } from '../../../components/layout/HudPanel'
import { StatusBadge } from '../../../components/feedback/Feedback'

import { fogOfWarModes, resolveFog, supportsFog } from '../../scenes/rendering/fogGeometry'

import type { Scene, FogOfWarMode } from '../../../types/scene'

import type { PublishedScene, LiveFogOfWarOperation } from '../../../types/presentation'

import styles from './LiveFogOfWarPanel.module.css'

interface LiveFogOfWarPanelProps {
    scene: PublishedScene
    sourceScene: Scene | null
    disabled: boolean
    onChange: (operation: LiveFogOfWarOperation) => void
}

export function LiveFogOfWarPanel({
    scene,
    sourceScene,
    disabled,
    onChange,
}: LiveFogOfWarPanelProps) {
    const { t } = useTranslation('live')
    const { t: sceneText } = useTranslation('scenes')

    if (!supportsFog(scene.presentationMode) || !scene.asset) {
        return null
    }

    const fog = resolveFog(scene.configuration.fogOfWar)

    const sourceZones =
        sourceScene?.id === scene.sceneId
            ? resolveFog(sourceScene.configuration.fogOfWar).zones
            : []

    const allRevealed = fog.zones.every(zone => zone.isRevealed)
    const allConcealed = fog.zones.every(zone => !zone.isRevealed)

    const revealedCount = fog.zones.filter(zone => zone.isRevealed).length

    return (
        <HudPanel
            title={t('fog.title')}
            subtitle={t('fog.description')}
            accent="primary"
            animateIn={false}
            actions={
                <StatusBadge tone={fog.mode === 'Disabled' ? 'warning' : 'success'}>
                    {sceneText(`fog.modes.${fog.mode}`)}
                </StatusBadge>
            }
        >
            <label className={styles.modeField}>
                <span>{sceneText('fog.mode')}</span>

                <Select
                    value={fog.mode}
                    disabled={disabled}
                    onChange={event => {
                        onChange({
                            mode: event.target.value as FogOfWarMode,
                        })
                    }}
                >
                    {fogOfWarModes.map(mode => (
                        <option key={mode} value={mode}>
                            {sceneText(`fog.modes.${mode}`)}
                        </option>
                    ))}
                </Select>
            </label>

            <p className={styles.hint}>{sceneText(`fog.modeHints.${fog.mode}`)}</p>

            {fog.zones.length === 0 ? (
                <p className={styles.hint}>{sceneText('fog.empty')}</p>
            ) : (
                <>
                    <div className={styles.bulkActions}>
                        <Button
                            variant="secondary"
                            disabled={disabled || allRevealed}
                            onClick={() => {
                                onChange({ isRevealed: true })
                            }}
                        >
                            <Eye size={16} aria-hidden="true" />

                            {sceneText('fog.revealAll')}
                        </Button>

                        <Button
                            variant="danger"
                            disabled={disabled || allConcealed}
                            onClick={() => {
                                onChange({ isRevealed: false })
                            }}
                        >
                            <EyeOff size={16} aria-hidden="true" />

                            {sceneText('fog.concealAll')}
                        </Button>
                    </div>

                    <div className={styles.summary}>
                        {t('fog.summary', {
                            revealed: revealedCount,
                            total: fog.zones.length,
                        })}
                    </div>

                    <ul className={styles.zoneList}>
                        {fog.zones.map((zone, index) => {
                            const sourceZone = sourceZones.find(item => item.id === zone.id)

                            const name =
                                sourceZone?.name?.trim() ||
                                sceneText('fog.defaultZoneName', {
                                    number: index + 1,
                                })

                            const action = zone.isRevealed
                                ? sceneText('fog.conceal')
                                : sceneText('fog.reveal')

                            return (
                                <li key={zone.id} className={styles.zone}>
                                    <div className={styles.zoneDetails}>
                                        <strong>{name}</strong>

                                        <StatusBadge tone={zone.isRevealed ? 'success' : 'warning'}>
                                            {zone.isRevealed
                                                ? t('fog.revealed')
                                                : t('fog.concealed')}
                                        </StatusBadge>
                                    </div>

                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        disabled={disabled}
                                        aria-label={`${action}: ${name}`}
                                        onClick={() => {
                                            onChange({
                                                zoneId: zone.id,
                                                isRevealed: !zone.isRevealed,
                                            })
                                        }}
                                    >
                                        {zone.isRevealed ? (
                                            <EyeOff size={16} aria-hidden="true" />
                                        ) : (
                                            <Eye size={16} aria-hidden="true" />
                                        )}

                                        {action}
                                    </Button>
                                </li>
                            )
                        })}
                    </ul>
                </>
            )}

            <p className={styles.hint}>{t('fog.snapshotHint')}</p>
        </HudPanel>
    )
}
