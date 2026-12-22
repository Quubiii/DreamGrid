import { useEffect, useRef, useState } from 'react'

import type { PointerEvent } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { RotateCcw, Save, X, Monitor, Ruler } from 'lucide-react'

import { getAsset } from '../../../api/assetApi'
import { getScene, updateScene } from '../../../api/sceneApi'
import { getCalibration, sameDisplayGeometry } from '../../../api/calibrationApi'
import { getDisplays } from '../../../api/presentationApi'

import { Button, Checkbox, Input, Select } from '../../../components/ui/Controls'

import { Alert, ProgressBar, StatusBadge } from '../../../components/feedback/Feedback'

import { HudPanel } from '../../../components/layout/HudPanel'

import type {
    Scene,
    SceneConfiguration,
    ContentTransform,
    ContentFitMode,
} from '../../../types/scene'

import { SceneRenderer } from '../rendering/SceneRenderer'

import {
    clamp,
    contentFitModes,
    DEFAULT_TRANSFORM,
    DEFAULT_VIEWPORT,
    getImageRect,
    SCENE_LIMITS,
} from '../rendering/sceneGeometry'

import { gridsEqual, resolveGrid } from '../rendering/gridGeometry'

import { clientToMapPoint, fogsEqual, resolveFog, supportsFog } from '../rendering/fogGeometry'

import { GridControls } from './GridControls'
import { FogControls } from './FogControls'
import { useFogEditor } from './useFogEditor'
import { SceneRangeField } from './SceneRangeField'

import styles from './SceneVisualEditor.module.css'

type EditorTool = 'transform' | 'appearance' | 'grid' | 'fog'

interface SceneVisualEditorProps {
    scene: Scene
    onClose: () => void
    onPublish?: (scene: Scene) => void
    onEditingChange?: (blocked: boolean) => void
    publishDisabled?: boolean
    locked?: boolean
}

interface DragOrigin {
    pointerId: number

    x: number
    y: number

    offsetX: number
    offsetY: number

    width: number
    height: number
}

class SceneChangedError extends Error {}

function configurationsEqual(a: SceneConfiguration, b: SceneConfiguration): boolean {
    return (
        a.backgroundColor === b.backgroundColor &&
        a.frameColor === b.frameColor &&
        a.frameWidth === b.frameWidth &&
        a.transform.offsetX === b.transform.offsetX &&
        a.transform.offsetY === b.transform.offsetY &&
        a.transform.scale === b.transform.scale &&
        a.transform.rotationDegrees === b.transform.rotationDegrees &&
        a.transform.fitMode === b.transform.fitMode &&
        gridsEqual(a.grid, b.grid) &&
        fogsEqual(a.fogOfWar, b.fogOfWar)
    )
}

export function SceneVisualEditor({
    scene,
    onClose,
    onPublish,
    onEditingChange,
    publishDisabled = false,
    locked = false,
}: SceneVisualEditorProps) {
    const { t, i18n } = useTranslation('scenes')
    const { t: common } = useTranslation('common')
    const { t: live } = useTranslation('live')

    const queryClient = useQueryClient()

    const [original, setOriginal] = useState(scene)

    const [draft, setDraft] = useState<SceneConfiguration>(scene.configuration)

    const [imageFailed, setImageFailed] = useState(false)

    const [loadedAssetId, setLoadedAssetId] = useState<string | null>(null)

    const [confirmClose, setConfirmClose] = useState(false)

    const [activeTool, setActiveTool] = useState<EditorTool>('transform')

    const dragRef = useRef<DragOrigin | null>(null)

    const mapGroupRef = useRef<SVGGElement | null>(null)

    // Calibration

    const calibrationQuery = useQuery({
        queryKey: ['calibration'],

        queryFn: ({ signal }) => getCalibration(signal),

        enabled: activeTool === 'grid',

        refetchOnMount: 'always',

        retry: false,
    })

    const calibrationProfile = calibrationQuery.data?.profile ?? null

    const calibrationDisplaysQuery = useQuery({
        queryKey: ['presentation', 'displays'],

        queryFn: ({ signal }) => getDisplays(signal),

        enabled: activeTool === 'grid' && calibrationProfile !== null,

        refetchInterval: 2000,

        retry: false,
    })

    const calibrationDisplays = calibrationDisplaysQuery.data ?? []

    const currentGeometry =
        calibrationDisplaysQuery.isSuccess && calibrationDisplays.length === 1
            ? calibrationDisplays[0].geometry
            : null

    const calibrationGeometryChanged =
        calibrationProfile !== null &&
        currentGeometry != null &&
        !sameDisplayGeometry(calibrationProfile.geometry, currentGeometry)

    // Scene asset

    const assetQuery = useQuery({
        queryKey: ['assets', 'detail', scene.assetId],

        queryFn: ({ signal }) => getAsset(scene.assetId ?? '', signal),

        enabled: scene.assetId !== null,

        retry: false,
    })

    const asset = assetQuery.data ?? null

    const dirty = !configurationsEqual(original.configuration, draft)

    // Scene persistence

    const save = useMutation({
        mutationFn: async (configuration: SceneConfiguration) => {
            const current = await getScene(scene.id)

            if (
                current.assetId !== original.assetId ||
                current.presentationMode !== original.presentationMode ||
                !configurationsEqual(current.configuration, original.configuration)
            ) {
                throw new SceneChangedError()
            }

            return updateScene(scene.id, {
                name: current.name,
                assetId: current.assetId,
                presentationMode: current.presentationMode,
                gmNotes: current.gmNotes,
                configuration,
            })
        },

        retry: false,

        onSuccess: async result => {
            setOriginal(result)
            setDraft(result.configuration)

            queryClient.setQueryData(['scenes', 'detail', result.id], result)

            await queryClient.invalidateQueries({
                queryKey: ['scenes'],
            })
        },
    })

    const busy = save.isPending || locked

    const imageReady = original.assetId === null || loadedAssetId === original.assetId

    const interactive = asset !== null && !busy && !imageFailed

    // Fog of war

    const fogSupported = supportsFog(scene.presentationMode) && scene.assetId !== null

    const fogActive = fogSupported && activeTool === 'fog'

    const fogInteractive = fogActive && interactive && imageReady

    const fogEditor = useFogEditor({
        fog: resolveFog(draft.fogOfWar),

        onChange: fogOfWar => {
            changeConfiguration({ fogOfWar })
        },

        makeZoneName: number => t('fog.defaultZoneName', { number }),
    })

    const editing = dirty || fogEditor.hasDraft

    const fogImageRect = asset
        ? getImageRect(DEFAULT_VIEWPORT, asset.width, asset.height, draft.transform.fitMode)
        : null

    useEffect(() => {
        onEditingChange?.(editing || busy)
    }, [editing, busy, onEditingChange])

    // Formatting

    const numberFormat = new Intl.NumberFormat(i18n.resolvedLanguage, {
        maximumFractionDigits: 2,
    })

    function percent(value: number) {
        return `${numberFormat.format(value * 100)}%`
    }

    // Configuration

    function changeConfiguration(changes: Partial<SceneConfiguration>) {
        setConfirmClose(false)

        setDraft(previous => ({
            ...previous,
            ...changes,
        }))
    }

    function changeTransform(changes: Partial<ContentTransform>) {
        setConfirmClose(false)

        setDraft(previous => ({
            ...previous,

            transform: {
                ...previous.transform,
                ...changes,
            },
        }))
    }

    function resetTransform() {
        changeConfiguration({
            transform: { ...DEFAULT_TRANSFORM },
        })
    }

    function resetAppearance() {
        changeConfiguration({
            backgroundColor: null,
            frameColor: null,
            frameWidth: null,
        })
    }

    function applyCalibration() {
        if (!calibrationProfile || busy) {
            return
        }

        changeConfiguration({
            grid: {
                ...resolveGrid(draft.grid),
                cellSize: calibrationProfile.cellSize,
            },
        })
    }

    // Editor tools

    function changeTool(tool: EditorTool) {
        if (fogEditor.hasDraft) {
            return
        }

        if (tool !== 'fog') {
            fogEditor.cancel()
        }

        dragRef.current = null

        setActiveTool(tool)
    }

    function getFogPoint(event: PointerEvent<HTMLDivElement>, clampToImage = false) {
        return clientToMapPoint(
            event.clientX,
            event.clientY,
            mapGroupRef.current,
            fogImageRect,
            clampToImage,
        )
    }

    // Pointer interaction

    function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
        if (!interactive || !event.isPrimary || event.button !== 0) {
            return
        }

        if (fogActive) {
            if (!fogInteractive) {
                return
            }

            const point = getFogPoint(event)

            if (!point) {
                return
            }

            const capture = fogEditor.pointerDown(point, event.pointerId)

            if (capture) {
                event.currentTarget.setPointerCapture(event.pointerId)
            }

            event.preventDefault()

            return
        }

        const bounds = event.currentTarget.getBoundingClientRect()

        if (bounds.width === 0 || bounds.height === 0) {
            return
        }

        dragRef.current = {
            pointerId: event.pointerId,

            x: event.clientX,
            y: event.clientY,

            offsetX: draft.transform.offsetX,
            offsetY: draft.transform.offsetY,

            width: bounds.width,
            height: bounds.height,
        }

        event.currentTarget.setPointerCapture(event.pointerId)

        event.preventDefault()
    }

    function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
        if (fogActive) {
            if (!fogInteractive) {
                return
            }

            const point = getFogPoint(event, true)

            if (point) {
                fogEditor.pointerMove(point, event.pointerId)
            }

            return
        }

        const drag = dragRef.current

        if (!interactive || !drag || drag.pointerId !== event.pointerId) {
            return
        }

        const offsetX = drag.offsetX + (event.clientX - drag.x) / drag.width

        const offsetY = drag.offsetY + (event.clientY - drag.y) / drag.height

        changeTransform({
            offsetX: clamp(offsetX, -SCENE_LIMITS.maxOffset, SCENE_LIMITS.maxOffset),

            offsetY: clamp(offsetY, -SCENE_LIMITS.maxOffset, SCENE_LIMITS.maxOffset),
        })
    }

    function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
        fogEditor.cancelPointer(event.pointerId)

        if (dragRef.current?.pointerId === event.pointerId) {
            dragRef.current = null
        }
    }

    function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
        if (fogInteractive) {
            const point = getFogPoint(event, true)

            if (point) {
                fogEditor.pointerUp(point, event.pointerId)
            }
        }

        handlePointerEnd(event)
    }

    // Closing

    function requestClose() {
        if (busy) {
            return
        }

        if (editing) {
            setConfirmClose(true)
            return
        }

        onClose()
    }

    return (
        <HudPanel
            title={original.name}
            subtitle={t('visual.privatePreview')}
            accent="primary"
            animateIn={false}
            actions={
                <StatusBadge tone={editing ? 'warning' : 'success'}>
                    {editing ? t('visual.unsaved') : t('visual.synchronized')}
                </StatusBadge>
            }
        >
            <div className={[styles.editorGrid, onPublish ? styles.liveEditorGrid : ''].join(' ')}>
                <section className={styles.previewColumn}>
                    <h3 className={styles.heading}>{t('visual.preview')}</h3>

                    <div className={styles.previewFrame}>
                        <div
                            className={styles.viewport}
                            data-interactive={interactive && (!fogActive || imageReady)}
                            data-fog-tool={fogActive ? fogEditor.tool : undefined}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerEnd}
                            onLostPointerCapture={handlePointerEnd}
                        >
                            <SceneRenderer
                                asset={asset}
                                configuration={draft}
                                audience="gm"
                                mapGroupRef={mapGroupRef}
                                fogEditing={fogActive ? fogEditor.editing : undefined}
                                label={t('visual.preview')}
                                onImageLoad={() => {
                                    setImageFailed(false)

                                    setLoadedAssetId(asset?.id ?? null)
                                }}
                                onImageError={() => {
                                    setImageFailed(true)
                                    setLoadedAssetId(null)
                                }}
                            />
                        </div>
                    </div>

                    {asset && (
                        <p className={styles.hint}>
                            {fogActive
                                ? t(`fog.toolHints.${fogEditor.tool}`)
                                : t('visual.previewHint')}
                        </p>
                    )}

                    {scene.assetId && assetQuery.isPending && (
                        <ProgressBar label={t('loading')} showValue={false} />
                    )}

                    {(imageFailed || (scene.assetId && assetQuery.isError)) && (
                        <Alert tone="danger" title={t('visual.imageFailed')} announce />
                    )}
                </section>

                <div className={styles.toolPanel}>
                    <div
                        className={styles.toolTabs}
                        role="group"
                        aria-label={t('visual.tools.title')}
                    >
                        <Button
                            size="sm"
                            variant={activeTool === 'transform' ? 'primary' : 'secondary'}
                            aria-pressed={activeTool === 'transform'}
                            disabled={fogEditor.hasDraft}
                            onClick={() => changeTool('transform')}
                        >
                            {t('visual.transform')}
                        </Button>

                        <Button
                            size="sm"
                            variant={activeTool === 'appearance' ? 'primary' : 'secondary'}
                            aria-pressed={activeTool === 'appearance'}
                            disabled={fogEditor.hasDraft}
                            onClick={() => changeTool('appearance')}
                        >
                            {t('visual.appearance')}
                        </Button>

                        <Button
                            size="sm"
                            variant={activeTool === 'grid' ? 'primary' : 'secondary'}
                            aria-pressed={activeTool === 'grid'}
                            disabled={fogEditor.hasDraft}
                            onClick={() => changeTool('grid')}
                        >
                            {t('visual.tools.grid')}
                        </Button>

                        {fogSupported && (
                            <Button
                                size="sm"
                                variant={activeTool === 'fog' ? 'primary' : 'secondary'}
                                aria-pressed={activeTool === 'fog'}
                                onClick={() => changeTool('fog')}
                            >
                                {t('fog.title')}
                            </Button>
                        )}
                    </div>

                    <div className={styles.controls}>
                        {/* Transformation */}

                        <fieldset
                            className={styles.controlSection}
                            disabled={busy || !asset}
                            hidden={activeTool !== 'transform'}
                        >
                            <legend>{t('visual.transform')}</legend>

                            <label className={styles.field}>
                                <span>{t('visual.fit')}</span>

                                <Select
                                    value={draft.transform.fitMode}
                                    onChange={event => {
                                        changeTransform({
                                            fitMode: event.target.value as ContentFitMode,
                                        })
                                    }}
                                >
                                    {contentFitModes.map(mode => (
                                        <option key={mode} value={mode}>
                                            {t(`visual.fitModes.${mode}`)}
                                        </option>
                                    ))}
                                </Select>
                            </label>

                            <SceneRangeField
                                label={t('visual.scale')}
                                displayValue={percent(draft.transform.scale)}
                                value={draft.transform.scale * 100}
                                min={SCENE_LIMITS.minScale * 100}
                                max={SCENE_LIMITS.maxScale * 100}
                                step={1}
                                onChange={value => {
                                    changeTransform({
                                        scale: value / 100,
                                    })
                                }}
                            />

                            <SceneRangeField
                                label={t('visual.offsetX')}
                                displayValue={percent(draft.transform.offsetX)}
                                value={draft.transform.offsetX * 100}
                                min={-SCENE_LIMITS.maxOffset * 100}
                                max={SCENE_LIMITS.maxOffset * 100}
                                step={1}
                                onChange={value => {
                                    changeTransform({
                                        offsetX: value / 100,
                                    })
                                }}
                            />

                            <SceneRangeField
                                label={t('visual.offsetY')}
                                displayValue={percent(draft.transform.offsetY)}
                                value={draft.transform.offsetY * 100}
                                min={-SCENE_LIMITS.maxOffset * 100}
                                max={SCENE_LIMITS.maxOffset * 100}
                                step={1}
                                onChange={value => {
                                    changeTransform({
                                        offsetY: value / 100,
                                    })
                                }}
                            />

                            <SceneRangeField
                                label={t('visual.rotation')}
                                displayValue={`${draft.transform.rotationDegrees}°`}
                                value={draft.transform.rotationDegrees}
                                min={SCENE_LIMITS.minRotation}
                                max={SCENE_LIMITS.maxRotation}
                                step={1}
                                onChange={value => {
                                    changeTransform({
                                        rotationDegrees: value,
                                    })
                                }}
                            />

                            <Button variant="ghost" size="sm" onClick={resetTransform}>
                                <RotateCcw size={16} aria-hidden="true" />

                                {t('visual.resetTransform')}
                            </Button>
                        </fieldset>

                        {/* Appearance */}

                        <fieldset
                            className={styles.controlSection}
                            disabled={busy}
                            hidden={activeTool !== 'appearance'}
                        >
                            <legend>{t('visual.appearance')}</legend>

                            <Checkbox
                                checked={draft.backgroundColor !== null}
                                onChange={event => {
                                    changeConfiguration({
                                        backgroundColor: event.target.checked ? '#000000' : null,
                                    })
                                }}
                            >
                                {t('visual.customBackground')}
                            </Checkbox>

                            {draft.backgroundColor !== null && (
                                <label className={styles.colorField}>
                                    <span>{t('visual.background')}</span>

                                    <Input
                                        type="color"
                                        value={draft.backgroundColor}
                                        onChange={event => {
                                            changeConfiguration({
                                                backgroundColor: event.target.value,
                                            })
                                        }}
                                    />

                                    <output>{draft.backgroundColor.toUpperCase()}</output>
                                </label>
                            )}

                            <SceneRangeField
                                label={t('visual.frameWidth')}
                                displayValue={percent(draft.frameWidth ?? 0)}
                                value={(draft.frameWidth ?? 0) * 100}
                                min={0}
                                max={SCENE_LIMITS.maxFrameWidth * 100}
                                step={0.1}
                                onChange={value => {
                                    changeConfiguration({
                                        frameWidth: value / 100,
                                    })
                                }}
                            />

                            {(draft.frameWidth ?? 0) > 0 && (
                                <label className={styles.colorField}>
                                    <span>{t('visual.frameColor')}</span>

                                    <Input
                                        type="color"
                                        value={draft.frameColor ?? '#FFFFFF'}
                                        onChange={event => {
                                            changeConfiguration({
                                                frameColor: event.target.value,
                                            })
                                        }}
                                    />

                                    <output>{(draft.frameColor ?? '#FFFFFF').toUpperCase()}</output>
                                </label>
                            )}

                            <Button variant="ghost" size="sm" onClick={resetAppearance}>
                                <RotateCcw size={16} aria-hidden="true" />

                                {t('visual.resetAppearance')}
                            </Button>
                        </fieldset>

                        {/* Tactical grid and calibration */}

                        {activeTool === 'grid' && (
                            <>
                                {calibrationProfile && (
                                    <div className={styles.calibrationBox}>
                                        <div className={styles.calibrationHeader}>
                                            <Ruler size={18} aria-hidden="true" />

                                            <strong>{live('calibration.saved')}</strong>

                                            <output>{calibrationProfile.cellSize}</output>
                                        </div>

                                        {calibrationGeometryChanged && (
                                            <Alert
                                                tone="warning"
                                                title={live('calibration.geometryChanged')}
                                            >
                                                {live('calibration.recalibrateHint')}
                                            </Alert>
                                        )}

                                        {!currentGeometry && (
                                            <p className={styles.hint}>
                                                {live('calibration.geometryUnknown')}
                                            </p>
                                        )}

                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            disabled={busy || calibrationQuery.isError}
                                            onClick={applyCalibration}
                                        >
                                            {live('calibration.apply')}
                                        </Button>
                                    </div>
                                )}

                                {!calibrationProfile && calibrationQuery.isSuccess && (
                                    <p className={styles.hint}>{live('calibration.noProfile')}</p>
                                )}

                                <GridControls
                                    grid={resolveGrid(draft.grid)}
                                    disabled={busy}
                                    onChange={grid => {
                                        changeConfiguration({ grid })
                                    }}
                                />
                            </>
                        )}

                        {/* Fog of war */}

                        {fogActive && <FogControls editor={fogEditor} disabled={!fogInteractive} />}
                    </div>
                </div>
            </div>

            {/* Save feedback */}

            {save.isPending && <ProgressBar label={t('saving')} showValue={false} />}

            {save.isSuccess && !editing && (
                <Alert tone="success" title={t('visual.saved')} announce />
            )}

            {save.isError && (
                <Alert
                    tone="danger"
                    title={
                        save.error instanceof SceneChangedError
                            ? t('visual.conflict')
                            : t('visual.saveFailed')
                    }
                    announce
                />
            )}

            {/* Discard confirmation */}

            {confirmClose && (
                <Alert tone="warning" title={t('visual.discardWarning')} announce>
                    <div className={styles.actions}>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                                setConfirmClose(false)
                            }}
                        >
                            {t('visual.continueEditing')}
                        </Button>

                        <Button variant="danger" size="sm" onClick={onClose}>
                            {t('visual.discard')}
                        </Button>
                    </div>
                </Alert>
            )}

            {/* Editor actions */}

            <div className={styles.actions}>
                <Button variant="ghost" disabled={busy} onClick={requestClose}>
                    <X size={18} aria-hidden="true" />

                    {common('actions.close')}
                </Button>

                <Button
                    disabled={
                        !dirty ||
                        busy ||
                        fogEditor.hasDraft ||
                        (scene.assetId !== null && !asset) ||
                        imageFailed ||
                        save.error instanceof SceneChangedError
                    }
                    onClick={() => {
                        setConfirmClose(false)
                        save.mutate(draft)
                    }}
                >
                    <Save size={18} aria-hidden="true" />

                    {t('visual.save')}
                </Button>
            </div>

            {/* Live presentation */}

            {onPublish && (
                <div className={styles.publishSection}>
                    {editing && (
                        <p className={styles.hint}>
                            {fogEditor.hasDraft
                                ? t('fog.finishBeforeSave')
                                : live('saveBeforePublish')}
                        </p>
                    )}

                    <Button
                        disabled={
                            busy ||
                            editing ||
                            publishDisabled ||
                            imageFailed ||
                            !imageReady ||
                            save.error instanceof SceneChangedError
                        }
                        onClick={() => onPublish(original)}
                    >
                        <Monitor size={18} aria-hidden="true" />

                        {live('publish')}
                    </Button>
                </div>
            )}
        </HudPanel>
    )
}
