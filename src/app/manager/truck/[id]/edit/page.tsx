import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { updateTruck, deleteTruck } from '../../../actions'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import DeleteButton from '@/components/DeleteButton'

export default async function TruckEditPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getSession()
    if (!session || session.role !== 'MANAGER' || !session.companyId) redirect('/login')

    const { id } = await params
    const truck = await prisma.truck.findUnique({
        where: { id, companyId: session.companyId }
    })

    if (!truck) return <div>Nicht gefunden oder kein Zugriff</div>

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <Link href={`/manager/truck/${id}`} className="btn btn-secondary" style={{ marginBottom: 16 }}>
                Zurück zur Detailansicht
            </Link>

            <h1 className="title">LKW Bearbeiten: {truck.licensePlate}</h1>

            <div className="card" style={{ maxWidth: 600 }}>
                <form action={updateTruck} style={{ display: 'grid', gap: 16 }}>
                    <input type="hidden" name="id" value={truck.id} />
                    <div>
                        <label className="label">Kennzeichen</label>
                        <input name="licensePlate" defaultValue={truck.licensePlate} required className="input" />
                    </div>
                    <div>
                        <label className="label">Name / Beschreibung</label>
                        <input name="name" defaultValue={truck.name || ''} className="input" />
                    </div>

                    <button className="btn btn-primary" style={{ marginTop: 16 }}>Speichern</button>
                </form>

                <form action={deleteTruck} style={{ marginTop: 32, borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
                    <input type="hidden" name="id" value={truck.id} />
                    <DeleteButton label="LKW Löschen" confirmMessage="LKW wirklich löschen? Alle Fotos gehen verloren." />
                    <p style={{ fontSize: '0.8rem', color: '#EF4444', marginTop: 8 }}>
                        Achtung: Alle Fotos dieses LKWs werden ebenfalls gelöscht.
                    </p>
                </form>
            </div>
        </main>
    )
}
