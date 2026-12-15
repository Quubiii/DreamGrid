import { useTranslation } from 'react-i18next'

import { BrandLogo } from
        '../../components/branding/BrandLogo'

export function DisplayPage() {
    const { t } = useTranslation('system')

    return (
        <main className="display-foundation">
            <h1>
                <BrandLogo size="large" />
            </h1>

            <p>WROCŁAW DREAM 2137</p>

            <span>
                {t('display.title')}
            </span>
        </main>
    )
}