import { prisma } from '@/lib/prisma'
import { createManager, updateCompany } from '../../actions'
import Link from 'next/link'

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const company = await prisma.company.findUnique({
        where: { id },
        include: { users: true }
    })

    if (!company) return <div>Nicht gefunden</div>

    const managers = company.users.filter(u => u.role === 'MANAGER')
    const drivers = company.users.filter(u => u.role === 'DRIVER')

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <Link href="/admin" className="btn btn-secondary" style={{ marginBottom: 16 }}>Zurück</Link>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                {/* Edit Company */}
                <div className="card">
                    <h2 className="subtitle">Unternehmensdaten</h2>
                    <form action={updateCompany} style={{ display: 'grid', gap: 16 }}>
                        <input type="hidden" name="id" value={company.id} />
                        <div>
                            <label className="label">Firmenname</label>
                            <input name="name" defaultValue={company.name} required className="input" />
                        </div>
                        <div>
                            <label className="label">Adresse</label>
                            <input name="address" defaultValue={company.address || ''} className="input" />
                        </div>
                        <div>
                            <label className="label">Kontakt E-Mail</label>
                            <input name="email" defaultValue={company.email} required type="email" className="input" />
                        </div>
                        <button className="btn btn-primary">Speichern</button>
                    </form>
                </div>

                {/* Create Manager */}
                <div className="card">
                    <h2 className="subtitle">Neuen Manager anlegen</h2>
                    <form action={createManager} style={{ display: 'grid', gap: 16 }}>
                        <input type="hidden" name="companyId" value={company.id} />
                        <div>
                            <label className="label">Name</label>
                            <input name="name" required className="input" placeholder="Max Mustermann" />
                        </div>
                        <div>
                            <label className="label">Email</label>
                            <input name="email" required type="email" className="input" placeholder="manager@firma.de" />
                        </div>
                        <div>
                            <label className="label">Passwort</label>
                            <input name="password" required type="text" className="input" placeholder="Geheim123!" />
                        </div>
                        <button className="btn btn-primary">Hinzufügen</button>
                    </form>
                </div>
            </div>

            <h2 className="title" style={{ marginTop: 48, marginBottom: 24 }}>Personal Liste</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                <div>
                    <h3 className="subtitle">Manager ({managers.length})</h3>
                    <div className="card">
                        <ul style={{ padding: 0, listStyle: 'none' }}>
                            {managers.length === 0 && <li style={{ color: 'var(--color-text-muted)' }}>Keine Manager</li>}
                            {managers.map(m => (
                                <li key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
                                    <div>
                                        <strong>{m.name}</strong> <br />
                                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{m.email}</span>
                                    </div>
                                    <Link href={`/admin/users/${m.id}`} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>
                                        Bearbeiten
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div>
                    <h3 className="subtitle">Fahrer ({drivers.length})</h3>
                    <div className="card">
                        <ul style={{ padding: 0, listStyle: 'none' }}>
                            {drivers.length === 0 && <li style={{ color: 'var(--color-text-muted)' }}>Keine Fahrer</li>}
                            {drivers.map(d => (
                                <li key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
                                    <div>
                                        <strong>{d.name}</strong> <br />
                                        <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{d.email}</span>
                                    </div>
                                    <Link href={`/admin/users/${d.id}`} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>
                                        Bearbeiten
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </main>
    )
}
