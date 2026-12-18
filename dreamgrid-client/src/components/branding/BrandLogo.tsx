import styles from './BrandLogo.module.css'

interface BrandLogoProps {
    size?: 'default' | 'large'
    animate?: boolean
    ignition?: boolean
}

export function BrandLogo({ size = 'default', animate = true, ignition = false }: BrandLogoProps) {
    const className = size === 'large' ? `${styles.logo} ${styles.large}` : styles.logo

    function renderLetters(text: string, prefix: string) {
        return Array.from(text).map((letter, index) => (
            <span key={`${prefix}-${index}`} data-brand-part={`${prefix}-${index}`}>
                {letter}
            </span>
        ))
    }

    return (
        <span className={className} data-motion-effect={animate ? 'chromatic' : undefined}>
            {ignition ? renderLetters('DREAM', 'dream') : 'DREAM'}

            <span className={styles.separator}>
                {ignition ? renderLetters('//', 'slash') : '//'}
            </span>

            {ignition ? renderLetters('GRID', 'grid') : 'GRID'}
        </span>
    )
}
