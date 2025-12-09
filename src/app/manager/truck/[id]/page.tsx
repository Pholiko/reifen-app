import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function TruckPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const truck = await prisma.truck.findUnique({
        where: { id },
        include: {
            photos: {
                orderBy: { createdAt: 'desc' },
                include: { driver: true }
            }
        }
    })

    if (!truck) {
        notFound()
    }

    const getStatusColor = (status?: string) => {
        if (status === 'CRITICAL') return '#EF4444'
        if (status === 'CHECK') return '#FBBF24'
        if (status === 'OK') return '#10B981'
        return '#E5E7EB'
    }

    const getStatusLabel = (status?: string) => {
        if (status === 'CRITICAL') return 'Kritisch'
        if (status === 'CHECK') return 'Prüfen'
        if (status === 'OK') return 'In Ordnung'
        return 'Neu / Offen'
    }

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <div>
                    <h1 className="title" style={{ marginBottom: 4 }}>{truck.licensePlate}</h1>
                    <p className="subtitle">{truck.name}</p>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                    <Link href={`/manager/truck/${id}/edit`} className="btn btn-secondary">Bearbeiten</Link>
                    <Link href="/manager" className="btn btn-secondary">Zurück zur Übersicht</Link>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
                {truck.photos.map((photo: any) => {
                    const statusColor = getStatusColor(photo.status)
                    return (
                        <div key={photo.id} className="card" style={{ padding: 0, overflow: 'hidden', borderTop: `4px solid ${statusColor}` }}>
                            <a href={photo.photoUrl} target="_blank" style={{ display: 'block', height: 200, backgroundColor: '#f4f5f7', position: 'relative' }}>
                                <img
                                    src={photo.photoUrl}
                                    alt={`${truck.licensePlate} - ${photo.position}`}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: 8,
                                    right: 8,
                                    backgroundColor: statusColor,
                                    color: statusColor === '#FBBF24' ? 'black' : 'white',
                                    padding: '4px 8px',
                                    borderRadius: 4,
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}>
                                    {getStatusLabel(photo.status)}
                                </div>
                            </a>
                            <div style={{ padding: 16 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                                    <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{photo.position || 'Unbekannt'}</h3>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }} suppressHydrationWarning>
                                        {new Date(photo.createdAt).toLocaleDateString('de-DE')}
                                    </span>
                                </div>
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>
                                    Fahrer: {photo.driver?.name || 'Unbekannt'}
                                </p>
                                {photo.note && (
                                    <div style={{ backgroundColor: '#F3F4F6', padding: 8, borderRadius: 4, marginTop: 8 }}>
                                        <p style={{ fontSize: '0.85rem', fontStyle: 'italic', margin: 0 }}>"{photo.note}"</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {truck.photos.length === 0 && (
                <div style={{ textAlign: 'center', padding: 48, backgroundColor: 'var(--color-secondary)', borderRadius: 'var(--radius)' }}>
                    <p>Noch keine Fotos für diesen LKW.</p>
                </div>
            )}
        </main>
    )
}
