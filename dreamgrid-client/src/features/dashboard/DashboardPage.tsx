import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getHealth } from '../../api/healthApi'
import { BrandLogo } from '../../components/branding/BrandLogo'

export function DashboardPage() {
    const health = useQuery({
        queryKey: ['health'],
        queryFn: ({ signal }) => getHealth(signal),
        refetchInterval: 10_000,
    })

    return (
        <main className="foundation-page">
            <h1>
                <BrandLogo />
            </h1>

            <p>Game Master Panel</p>

            <section>
                <h2>Backend status</h2>

                {health.isPending ? (
                    <p>Connecting...</p>
                ) : health.isError ? (
                    <p>Backend unavailable</p>
                ) : (
                    <>
                        <p>Status: {health.data.status}</p>
                        <p>Version: {health.data.version}</p>
                    </>
                )}

                <button
                    type="button"
                    disabled={health.isFetching}
                    onClick={() => void health.refetch()}
                >
                    Refresh status
                </button>
            </section>

            <Link to="/display">
                Open tabletop display
            </Link>
        </main>
    )
}