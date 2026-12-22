import { useState } from 'react'

import { useTranslation } from 'react-i18next'

import { Eye, EyeOff, MousePointer2, Square, Pentagon, Undo2, Trash2, Check, X } from 'lucide-react'

import { Button, IconButton, Input, Select } from '../../../components/ui/Controls'

import { Alert } from '../../../components/feedback/Feedback'

import type { FogOfWarMode, VisibilityZone } from '../../../types/scene'

import { FOG_LIMITS, fogOfWarModes } from '../rendering/fogGeometry'

import type { FogEditor } from './useFogEditor'

import styles from './FogControls.module.css'

interface FogControlsProps {
    editor: FogEditor
    disabled: boolean
}

interface ZoneNameProps {
    zone: VisibilityZone
    disabled: boolean
    onRename: (name: string) => void
}

function ZoneName({ zone, disabled, onRename }: ZoneNameProps) {
    const { t } = useTranslation('scenes')

    const [name, setName] = useState(zone.name ?? '')

    const valid = name.trim().length > 0 && name.trim().length <= FOG_LIMITS.maxNameLength

    return (
        <form
            className={styles.nameForm}
            onSubmit={event => {
                event.preventDefault()

                if (valid && !disabled) {
                    onRename(name)
                }
            }}
        >
            <label className={styles.field}>
                <span>{t('fog.zoneName')}</span>

                <Input
                    value={name}
                    disabled={disabled}
                    maxLength={FOG_LIMITS.maxNameLength}
                    onChange={event => {
                        setName(event.target.value)
                    }}
                />
            </label>

            <Button
                size="sm"
                type="submit"
                variant="secondary"
                disabled={disabled || !valid || name.trim() === zone.name}
            >
                {t('fog.rename')}
            </Button>
        </form>
    )
}

export function FogControls({ editor, disabled }: FogControlsProps) {
    const { t } = useTranslation('scenes')

    const { fog, tool, selected, hasDraft, canUndo } = editor

    const atLimit = fog.zones.length >= FOG_LIMITS.maxZones

    return (
        <fieldset className={styles.section} disabled={disabled}>
            <legend>{t('fog.title')}</legend>

            <label className={styles.field}>
                <span>{t('fog.mode')}</span>

                <Select
                    value={fog.mode}
                    disabled={hasDraft}
                    onChange={event => {
                        editor.setMode(event.target.value as FogOfWarMode)
                    }}
                >
                    {fogOfWarModes.map(mode => (
                        <option key={mode} value={mode}>
                            {t(`fog.modes.${mode}`)}
                        </option>
                    ))}
                </Select>
            </label>

            <p className={styles.hint}>{t(`fog.modeHints.${fog.mode}`)}</p>

            <div className={styles.toolbar} role="group" aria-label={t('fog.tools.title')}>
                <Button
                    size="sm"
                    variant={tool === 'select' ? 'primary' : 'secondary'}
                    aria-pressed={tool === 'select'}
                    disabled={hasDraft}
                    onClick={() => editor.begin('select')}
                >
                    <MousePointer2 size={16} aria-hidden="true" />

                    {t('fog.tools.select')}
                </Button>

                <Button
                    size="sm"
                    variant={tool === 'rectangle' ? 'primary' : 'secondary'}
                    aria-pressed={tool === 'rectangle'}
                    disabled={hasDraft || atLimit}
                    onClick={() => editor.begin('rectangle')}
                >
                    <Square size={16} aria-hidden="true" />

                    {t('fog.tools.rectangle')}
                </Button>

                <Button
                    size="sm"
                    variant={tool === 'polygon' ? 'primary' : 'secondary'}
                    aria-pressed={tool === 'polygon'}
                    disabled={hasDraft || atLimit}
                    onClick={() => editor.begin('polygon')}
                >
                    <Pentagon size={16} aria-hidden="true" />

                    {t('fog.tools.polygon')}
                </Button>

                <Button size="sm" variant="secondary" disabled={!canUndo} onClick={editor.undo}>
                    <Undo2 size={16} aria-hidden="true" />

                    {t('fog.tools.undo')}
                </Button>
            </div>

            <p className={styles.hint}>{t(`fog.toolHints.${tool}`)}</p>

            {tool !== 'select' && (
                <div className={styles.drawingActions}>
                    {tool === 'polygon' && (
                        <>
                            <output>
                                {t('fog.vertices', {
                                    count: editor.vertexCount,
                                    max: FOG_LIMITS.maxVertices,
                                })}
                            </output>

                            <Button
                                size="sm"
                                disabled={editor.vertexCount < 3}
                                onClick={editor.finishPolygon}
                            >
                                <Check size={16} aria-hidden="true" />

                                {t('fog.finishPolygon')}
                            </Button>
                        </>
                    )}

                    <Button size="sm" variant="ghost" onClick={editor.cancel}>
                        <X size={16} aria-hidden="true" />

                        {t('fog.cancelDrawing')}
                    </Button>
                </div>
            )}

            {editor.error && (
                <Alert tone="warning" title={t(`fog.errors.${editor.error}`)} announce />
            )}

            <div className={styles.listHeader}>
                <strong>{t('fog.zones')}</strong>

                <output>
                    {fog.zones.length} / {FOG_LIMITS.maxZones}
                </output>
            </div>

            {fog.zones.length === 0 && <p className={styles.hint}>{t('fog.empty')}</p>}

            <div className={styles.zoneList}>
                {fog.zones.map(zone => (
                    <div
                        key={zone.id}
                        className={styles.zoneRow}
                        data-selected={zone.id === selected?.id}
                    >
                        <Button
                            size="sm"
                            variant="ghost"
                            className={styles.zoneSelect}
                            aria-pressed={zone.id === selected?.id}
                            disabled={hasDraft}
                            onClick={() => editor.selectZone(zone.id)}
                        >
                            {zone.name}
                        </Button>

                        <IconButton
                            size="sm"
                            variant="ghost"
                            label={zone.isRevealed ? t('fog.conceal') : t('fog.reveal')}
                            disabled={hasDraft}
                            onClick={() => editor.toggleZone(zone.id)}
                        >
                            {zone.isRevealed ? (
                                <Eye size={18} className={styles.revealed} aria-hidden="true" />
                            ) : (
                                <EyeOff size={18} className={styles.concealed} aria-hidden="true" />
                            )}
                        </IconButton>
                    </div>
                ))}
            </div>

            {fog.zones.length > 0 && (
                <div className={styles.bulkActions}>
                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={hasDraft || fog.zones.every(zone => zone.isRevealed)}
                        onClick={() => editor.setAllVisibility(true)}
                    >
                        {t('fog.revealAll')}
                    </Button>

                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={hasDraft || fog.zones.every(zone => !zone.isRevealed)}
                        onClick={() => editor.setAllVisibility(false)}
                    >
                        {t('fog.concealAll')}
                    </Button>
                </div>
            )}

            {selected && (
                <div className={styles.selectedZone}>
                    <strong>{t('fog.selectedZone')}</strong>

                    <ZoneName
                        key={`${selected.id}:${selected.name}`}
                        zone={selected}
                        disabled={disabled || hasDraft}
                        onRename={editor.renameSelected}
                    />

                    <div className={styles.bulkActions}>
                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={hasDraft}
                            onClick={() => editor.begin('rectangle', true)}
                        >
                            {t('fog.redrawRectangle')}
                        </Button>

                        <Button
                            size="sm"
                            variant="secondary"
                            disabled={hasDraft}
                            onClick={() => editor.begin('polygon', true)}
                        >
                            {t('fog.redrawPolygon')}
                        </Button>
                    </div>

                    <Button
                        size="sm"
                        variant="danger"
                        disabled={hasDraft}
                        onClick={editor.removeSelected}
                    >
                        <Trash2 size={16} aria-hidden="true" />

                        {t('fog.deleteZone')}
                    </Button>
                </div>
            )}
        </fieldset>
    )
}
