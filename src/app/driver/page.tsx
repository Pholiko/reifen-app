import DriverForm from '@/components/DriverForm'
import { getSession } from '@/lib/auth'
import { logoutAction } from '@/app/common-actions'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

export default async function DriverPage() {
    const session = await getSession()
    if (!session || !session.companyId) redirect('/login')

    const companyId = session.companyId

    // Fetch Available Trucks for Dropdown
    const trucks = await prisma.truck.findMany({
        where: { companyId },
        orderBy: { licensePlate: 'asc' }
    })

    // Fetch History for this driver
    const history = await prisma.tirePhoto.findMany({
        where: { driverId: session.userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { truck: true }
    })

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 className="title">Fahrer App</h1>
                <form action={logoutAction}>
                    <button className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>Logout</button>
                </form>
            </div>

            <p className="subtitle" style={{ marginBottom: 24 }}>Hallo. Bitte wählen Sie Ihr Fahrzeug.</p>

            <div style={{ maxWidth: 480, margin: '0 auto', marginBottom: 48 }}>
                <DriverForm trucks={trucks} />
            </div>

            <h2 className="title" style={{ fontSize: '1.5rem' }}>Meine letzten Uploads</h2>
            <div style={{ display: 'grid', gap: 16 }}>
                {history.length === 0 && <p className="subtitle">Noch keine Fotos hochgeladen.</p>}
                {history.map((photo: any) => (
                    <div key={photo.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                        <img src={photo.photoUrl} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 4 }} />
                        <div>
                            <p style={{ fontWeight: 600 }}>{photo.truck.licensePlate}</p>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                {photo.position} • {new Date(photo.createdAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </main>
    )
}
