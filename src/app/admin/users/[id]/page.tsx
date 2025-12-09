import { prisma } from '@/lib/prisma'
import { updateUser, deleteUser } from '../../actions'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import DeleteButton from '@/components/DeleteButton'

// In component:
// (Removed rogue JSX)

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const user = await prisma.user.findUnique({
        where: { id },
        include: { company: true }
    })

    if (!user) return <div>Nutzer nicht gefunden</div>

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <Link href={`/admin/companies/${user.companyId}`} className="btn btn-secondary" style={{ marginBottom: 16 }}>
                Zurück zur Firma
            </Link>

            <h1 className="title">Nutzer Bearbeiten</h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>Rolle: {user.role} bei {user.company.name}</p>

            <div className="card" style={{ maxWidth: 600 }}>
                <form action={updateUser} style={{ display: 'grid', gap: 16 }}>
                    <input type="hidden" name="id" value={user.id} />
                    <div>
                        <label className="label">Name</label>
                        <input name="name" defaultValue={user.name} required className="input" />
                    </div>
                    <div>
                        <label className="label">Login E-Mail</label>
                        <input name="email" defaultValue={user.email} required type="email" className="input" />
                    </div>

                    <button className="btn btn-primary" style={{ marginTop: 16 }}>Speichern</button>
                </form>

                <form action={deleteUser} style={{ marginTop: 32, borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
                    <input type="hidden" name="id" value={user.id} />
                    <DeleteButton label="Benutzer Löschen" confirmMessage="Benutzer wirklich löschen?" />
                </form>
            </div>
        </main>
    )
}
