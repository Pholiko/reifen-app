import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { logoutAction } from '@/app/common-actions'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
    const companies = await prisma.company.findMany({
        include: {
            users: { select: { role: true } },
            _count: { select: { trucks: true } }
        }
    })

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <h1 className="title">Admin Dashboard</h1>
                <form action={logoutAction}>
                    <button className="btn btn-secondary">Abmelden</button>
                </form>
            </div>

            <div style={{ marginBottom: 32 }}>
                <Link href="/admin/companies/new" className="btn btn-primary">Neues Unternehmen anlegen</Link>
            </div>

            <div className="card">
                <h2 className="subtitle">Unternehmen</h2>
                {companies.length === 0 ? (
                    <p>Keine Unternehmen vorhanden.</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                <th style={{ padding: 12 }}>Name</th>
                                <th style={{ padding: 12 }}>Manager</th>
                                <th style={{ padding: 12 }}>Fahrer</th>
                                <th style={{ padding: 12 }}>LKWs</th>
                                <th style={{ padding: 12 }}>Aktionen</th>
                            </tr>
                        </thead>
                        <tbody>
                            {companies.map(c => {
                                const managerCount = c.users.filter(u => u.role === 'MANAGER').length
                                const driverCount = c.users.filter(u => u.role === 'DRIVER').length
                                return (
                                    <tr key={c.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: 12 }}>{c.name}</td>
                                        <td style={{ padding: 12 }}>
                                            <span style={{ backgroundColor: '#DBEAFE', color: '#1E40AF', padding: '2px 8px', borderRadius: 4, fontSize: '0.9rem', fontWeight: 'bold' }}>
                                                {managerCount}
                                            </span>
                                        </td>
                                        <td style={{ padding: 12 }}>
                                            <span style={{ backgroundColor: '#ECFDF5', color: '#065F46', padding: '2px 8px', borderRadius: 4, fontSize: '0.9rem', fontWeight: 'bold' }}>
                                                {driverCount}
                                            </span>
                                        </td>
                                        <td style={{ padding: 12 }}>{c._count.trucks}</td>
                                        <td style={{ padding: 12 }}>
                                            <Link href={`/admin/companies/${c.id}`} style={{ color: 'var(--color-primary)' }}>Verwalten</Link>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </main>
    )
}
