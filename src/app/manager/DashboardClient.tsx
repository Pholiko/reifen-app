'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createTruck, createDriver } from './actions'
import { logoutAction } from '@/app/common-actions'

// Re-export logout for convenience if needed, or pass as prop. 
// Actually, server actions can be imported directly into client components.

type DashboardProps = {
    companyName: string
    trucks: any[]
    drivers: any[]
    newPhotosCount: number
}

export default function DashboardClient({ companyName, trucks, drivers, newPhotosCount }: DashboardProps) {
    const [searchTerm, setSearchTerm] = useState('')
    const [activeTab, setActiveTab] = useState<'overview' | 'admin'>('overview')

    // Filter Trucks
    const filteredTrucks = trucks.filter(t =>
        t.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    // Filter Drivers
    const filteredDrivers = drivers.filter(d =>
        d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getStatusColor = (status?: string) => {
        if (status === 'CRITICAL') return '#EF4444' // Red
        if (status === 'CHECK') return '#FBBF24'    // Yellow
        if (status === 'OK') return '#10B981'       // Green
        return '#E5E7EB' // Gray
    }

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 className="title" style={{ marginBottom: 4 }}>Willkommen, {companyName}</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Flottenmanagement</p>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                    <button
                        className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        Übersicht
                    </button>
                    <button
                        className={`btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setActiveTab('admin')}
                    >
                        Verwaltung
                    </button>
                    {/* Logout Form - creating a form on the fly or importing action */}
                    <form action={logoutAction}>
                        <button className="btn btn-secondary">Abmelden</button>
                    </form>
                </div>
            </div>

            {activeTab === 'overview' && (
                <>
                    {/* KPIs */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginBottom: 32 }}>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>{trucks.length}</h3>
                            <p>Fahrzeuge</p>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <h3 style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>{drivers.length}</h3>
                            <p>Fahrer</p>
                        </div>
                        <Link href="/manager/review" style={{ textDecoration: 'none' }}>
                            <div className="card" style={{ textAlign: 'center', borderColor: newPhotosCount > 0 ? '#EF4444' : 'var(--color-border)', borderWidth: newPhotosCount > 0 ? 2 : 1 }}>
                                <h3 style={{ fontSize: '2rem', color: newPhotosCount > 0 ? '#EF4444' : 'var(--color-success)' }}>{newPhotosCount}</h3>
                                <p>Neue Fotos (Review)</p>
                            </div>
                        </Link>
                    </div>

                    {/* Search */}
                    <div style={{ marginBottom: 24 }}>
                        <input
                            className="input"
                            placeholder="Suche nach Kennzeichen oder Fahrer..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Truck List */}
                    <h2 className="subtitle">Fahrzeugliste</h2>
                    <div style={{ display: 'grid', gap: 16, marginBottom: 48 }}>
                        {filteredTrucks.map(truck => {
                            const lastPhoto = truck.photos[0]
                            const statusColor = getStatusColor(lastPhoto?.status)

                            return (
                                <Link key={truck.id} href={`/manager/truck/${truck.id}`} style={{ textDecoration: 'none' }}>
                                    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `6px solid ${statusColor}` }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.25rem' }}>{truck.licensePlate}</h3>
                                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{truck.name}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            {lastPhoto ? (
                                                <>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        padding: '4px 8px',
                                                        borderRadius: 4,
                                                        backgroundColor: statusColor,
                                                        color: statusColor === '#FBBF24' ? 'black' : 'white',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 600
                                                    }}>
                                                        {lastPhoto.status}
                                                    </span>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 4 }} suppressHydrationWarning>
                                                        {new Date(lastPhoto.createdAt).toLocaleDateString('de-DE')}
                                                    </div>
                                                </>
                                            ) : (
                                                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Keine Daten</span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                </>
            )}

            {activeTab === 'admin' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
                    <div className="card">
                        <h2 className="subtitle">Neuen LKW anlegen</h2>
                        <form action={createTruck} style={{ display: 'grid', gap: 16 }}>
                            <div>
                                <label className="label">Kennzeichen</label>
                                <input name="licensePlate" required className="input" placeholder="M-XY 123" />
                            </div>
                            <div>
                                <label className="label">Name / Beschreibung</label>
                                <input name="name" className="input" placeholder="Roter Scania" />
                            </div>
                            <button className="btn btn-primary">LKW Speichern</button>
                        </form>
                    </div>

                    <div className="card">
                        <h2 className="subtitle">Neuen Fahrer anlegen</h2>
                        <form action={createDriver} style={{ display: 'grid', gap: 16 }}>
                            <div>
                                <label className="label">Name</label>
                                <input name="name" required className="input" placeholder="Fahrer Name" />
                            </div>
                            <div>
                                <label className="label">Login E-Mail</label>
                                <input name="email" required type="email" className="input" placeholder="fahrer@firma.de" />
                            </div>
                            <div>
                                <label className="label">Login Passwort</label>
                                <input name="password" required className="input" placeholder="***" />
                            </div>
                            <button className="btn btn-primary">Fahrer Speichern</button>
                        </form>
                    </div>

                    <div className="card" style={{ gridColumn: '1 / -1' }}>
                        <h2 className="subtitle">Fahrer Liste</h2>
                        <ul>
                            {filteredDrivers.map(d => (
                                <li key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                                    <span><strong>{d.name}</strong> ({d.email})</span>
                                    <Link href={`/manager/drivers/${d.id}`} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '2px 8px' }}>
                                        Bearbeiten
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </main>
    )
}
