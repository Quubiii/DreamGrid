import { useTranslation } from 'react-i18next'

import { RotateCcw } from 'lucide-react'

import { Button, Checkbox, Input } from '../../../components/ui/Controls'

import type { GridConfiguration } from '../../../types/scene'

import { DEFAULT_GRID, GRID_LIMITS } from '../rendering/gridGeometry'

import { SceneRangeField } from './SceneRangeField'

import styles from './SceneVisualEditor.module.css'

interface GridControlsProps {
    grid: GridConfiguration
    disabled?: boolean
    onChange: (grid: GridConfiguration) => void
}

export function GridControls({ grid, disabled = false, onChange }: GridControlsProps) {
    const { t, i18n } = useTranslation('scenes')

    const numberFormat = new Intl.NumberFormat(i18n.resolvedLanguage, {
        maximumFractionDigits: 2,
    })

    function units(value: number) {
        return `${numberFormat.format(value)} ${t('grid.unit')}`
    }

    function change(changes: Partial<GridConfiguration>) {
        onChange({
            ...grid,
            ...changes,
        })
    }

    return (
        <fieldset className={styles.controlSection} disabled={disabled}>
            <legend>{t('grid.title')}</legend>

            <Checkbox
                checked={grid.visible}
                onChange={event => {
                    change({
                        visible: event.target.checked,
                    })
                }}
            >
                {t('grid.visible')}
            </Checkbox>

            <SceneRangeField
                label={t('grid.cellSize')}
                displayValue={units(grid.cellSize)}
                value={grid.cellSize}
                min={GRID_LIMITS.minCellSize}
                max={GRID_LIMITS.maxCellSize}
                step={1}
                disabled={!grid.visible}
                onChange={value => {
                    change({
                        cellSize: value,
                    })
                }}
            />

            <SceneRangeField
                label={t('grid.offsetX')}
                displayValue={units(grid.offsetX)}
                value={grid.offsetX}
                min={-GRID_LIMITS.maxOffset}
                max={GRID_LIMITS.maxOffset}
                step={1}
                disabled={!grid.visible}
                onChange={value => {
                    change({
                        offsetX: value,
                    })
                }}
            />

            <SceneRangeField
                label={t('grid.offsetY')}
                displayValue={units(grid.offsetY)}
                value={grid.offsetY}
                min={-GRID_LIMITS.maxOffset}
                max={GRID_LIMITS.maxOffset}
                step={1}
                disabled={!grid.visible}
                onChange={value => {
                    change({
                        offsetY: value,
                    })
                }}
            />

            <SceneRangeField
                label={t('grid.opacity')}
                displayValue={`${numberFormat.format(grid.opacity * 100)}%`}
                value={grid.opacity * 100}
                min={0}
                max={100}
                step={1}
                disabled={!grid.visible}
                onChange={value => {
                    change({
                        opacity: value / 100,
                    })
                }}
            />

            <label className={styles.colorField}>
                <span>{t('grid.color')}</span>

                <Input
                    type="color"
                    value={grid.color}
                    disabled={!grid.visible}
                    onChange={event => {
                        change({
                            color: event.target.value,
                        })
                    }}
                />

                <output>{grid.color.toUpperCase()}</output>
            </label>

            <p className={styles.hint}>{t('grid.hint')}</p>

            <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                    onChange({
                        ...DEFAULT_GRID,
                    })
                }}
            >
                <RotateCcw size={16} aria-hidden="true" />

                {t('grid.reset')}
            </Button>
        </fieldset>
    )
}
