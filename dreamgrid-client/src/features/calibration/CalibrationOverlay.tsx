import { useTranslation } from 'react-i18next'

import { DEFAULT_VIEWPORT } from '../scenes/rendering/sceneGeometry'

import { DisplayFeedbackReporter } from '../presentation/components/DisplayFeedbackReporter'

import styles from './Calibration.module.css'

interface CalibrationOverlayProps {
    diameter: number
    embedded?: boolean
    revision?: number
}

export function CalibrationOverlay({
    diameter,
    embedded = false,
    revision,
}: CalibrationOverlayProps) {
    const { t } = useTranslation('live')

    const { width, height } = DEFAULT_VIEWPORT

    const centerX = width / 2
    const centerY = height / 2

    const radius = diameter / 2

    return (
        <div className={[styles.overlay, embedded ? styles.embedded : ''].join(' ')}>
            <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label={t('calibration.title')}
            >
                <rect width={width} height={height} fill="#000000" />

                <circle
                    cx={centerX}
                    cy={centerY}
                    r={radius}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                />

                {[0, 90, 180, 270].map(angle => (
                    <line
                        key={angle}
                        x1={centerX}
                        y1={centerY - radius - 5}
                        x2={centerX}
                        y2={centerY - radius - 20}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                        transform={`rotate(${angle} ${centerX} ${centerY})`}
                    />
                ))}
            </svg>

            {!embedded && revision !== undefined && (
                <DisplayFeedbackReporter
                    revision={revision}
                    renderedRevision={null}
                    status="Calibration"
                    calibrationDiameter={diameter}
                />
            )}
        </div>
    )
}
