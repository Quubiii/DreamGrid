import styles from './BrandLogo.module.css'

interface BrandLogoProps {
    size?: 'default' | 'large'
    animate?: boolean
}

export function BrandLogo({ size = 'default', animate = true }: BrandLogoProps) {
    const className = size === 'large' ? `${styles.logo} ${styles.large}` : styles.logo

    return (
        <span className={className} data-motion-effect={animate ? 'chromatic' : undefined}>
            DREAM
            <span className={styles.separator}>//</span>
            GRID
        </span>
    )
}
