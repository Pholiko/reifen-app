import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { updateDriver, deleteDriver } from '../../actions'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import DeleteButton from '@/components/DeleteButton'

// In component:
// (Removed rogue JSX)

export default async function DriverEditPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await getSession()
    if (!session || session.role !== 'MANAGER' || !session.companyId) redirect('/login')

    const { id } = await params
    const driver = await prisma.user.findUnique({
        where: { id, companyId: session.companyId }
    })

    if (!driver) return <div>Nicht gefunden oder kein Zugriff</div>

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <Link href="/manager" className="btn btn-secondary" style={{ marginBottom: 16 }}>
                Zurück zum Dashboard
            </Link>

            <h1 className="title">Fahrer Bearbeiten</h1>

            <div className="card" style={{ maxWidth: 600 }}>
                <form action={updateDriver} style={{ display: 'grid', gap: 16 }}>
                    <input type="hidden" name="id" value={driver.id} />
                    <div>
                        <label className="label">Name</label>
                        <input name="name" defaultValue={driver.name} required className="input" />
                    </div>
                    <div>
                        <label className="label">Login E-Mail</label>
                        <input name="email" defaultValue={driver.email} required type="email" className="input" />
                    </div>

                    <button className="btn btn-primary" style={{ marginTop: 16 }}>Speichern</button>
                </form>

                <form action={deleteDriver} style={{ marginTop: 32, borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
                    <input type="hidden" name="id" value={driver.id} />
                    <DeleteButton label="Fahrer Löschen" confirmMessage="Fahrer wirklich löschen? Dies kann nicht rückgängig gemacht werden." />
                    <p style={{ fontSize: '0.8rem', color: '#EF4444', marginTop: 8 }}>Achtung: Löschen ist endgültig.</p>
                </form>
            </div>
        </main>
    )
}
