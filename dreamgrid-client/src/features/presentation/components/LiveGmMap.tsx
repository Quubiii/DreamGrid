import { useTranslation } from 'react-i18next'

import { HudPanel } from '../../../components/layout/HudPanel'
import { StatusBadge } from '../../../components/feedback/Feedback'

import { SceneRenderer } from '../../scenes/rendering/SceneRenderer'

import { resolveFog, supportsFog } from '../../scenes/rendering/fogGeometry'

import type { Scene } from '../../../types/scene'

import type { PublishedScene, LiveFogOfWarOperation } from '../../../types/presentation'

import styles from './LiveGmMap.module.css'

interface LiveGmMapProps {
    scene: PublishedScene
    sourceScene: Scene | null
    disabled: boolean
    onChange: (operation: LiveFogOfWarOperation) => void
    compact?: boolean
}

export function LiveGmMap({
    scene,
    sourceScene,
    disabled,
    onChange,
    compact = false,
}: LiveGmMapProps) {
    const { t } = useTranslation('live')
    const { t: sceneText } = useTranslation('scenes')

    const source = sourceScene?.id === scene.sceneId ? sourceScene : null

    const fog = resolveFog(scene.configuration.fogOfWar)

    const sourceZones = new Map(
        resolveFog(source?.configuration.fogOfWar).zones.map(zone => [zone.id, zone.name] as const),
    )

    const configuration = {
        ...scene.configuration,

        fogOfWar: {
            ...fog,

            zones: fog.zones.map((zone, index) => ({
                ...zone,

                name:
                    sourceZones.get(zone.id)?.trim() ||
                    sceneText('fog.defaultZoneName', {
                        number: index + 1,
                    }),
            })),
        },
    }

    const interactive = !disabled && scene.asset !== null && supportsFog(scene.presentationMode)

    return (
        <HudPanel
            title={t('command.gmMap')}
            subtitle={source?.name ?? scene.sceneId}
            accent="secondary"
            animateIn={false}
            actions={<StatusBadge tone="info">{t('command.private')}</StatusBadge>}
            className={compact ? styles.presentationPanel : ''}
        >
            <div className={styles.map}>
                <SceneRenderer
                    asset={scene.asset}
                    configuration={configuration}
                    audience="gm"
                    label={t('command.gmMap')}
                    fogZoneControls={
                        interactive
                            ? {
                                  onActivate: zone => {
                                      onChange({
                                          zoneId: zone.id,
                                          isRevealed: !zone.isRevealed,
                                      })
                                  },

                                  getLabel: zone => {
                                      const action = zone.isRevealed
                                          ? sceneText('fog.conceal')
                                          : sceneText('fog.reveal')

                                      return `${action}: ${zone.name ?? ''}`
                                  },
                              }
                            : undefined
                    }
                />
            </div>

            {!compact && scene.asset && supportsFog(scene.presentationMode) && (
                <div className={styles.legend}>
                    <span className={styles.revealed}>{t('fog.revealed')}</span>

                    <span className={styles.concealed}>{t('fog.concealed')}</span>

                    <span className={styles.hint}>
                        {interactive ? t('command.mapHint') : t('command.mapLocked')}
                    </span>
                </div>
            )}
        </HudPanel>
    )
}
