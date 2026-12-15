import styles from './BrandLogo.module.css'

interface BrandLogoProps {
    size?: 'default' | 'large'
}

export function BrandLogo({
                              size = 'default',
                          }: BrandLogoProps) {
    const className = size === 'large'
        ? `${styles.logo} ${styles.large}`
        : styles.logo

    return (
        <span className={className}>
            DREAM<span className={styles.separator}>//</span>GRID
        </span>
    )
}