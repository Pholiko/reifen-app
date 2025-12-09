import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { updatePhotoStatus } from '../review-action'
import Link from 'next/link'

export default async function ReviewPage() {
    const session = await getSession()
    if (!session || !session.companyId) redirect('/login')

    const photos = await prisma.tirePhoto.findMany({
        where: {
            truck: { companyId: session.companyId },
            status: 'NEW'
        },
        include: { truck: true, driver: true },
        orderBy: { createdAt: 'desc' }
    })

    return (
        <main className="container" style={{ paddingTop: 32 }}>
            <Link href="/manager" className="btn btn-secondary">Zurück zum Dashboard</Link>
            <h1 className="title" style={{ marginTop: 16 }}>Foto-Review ({photos.length})</h1>

            {photos.length === 0 ? <p>Alle Fotos überprüft.</p> : (
                <div style={{ display: 'grid', gap: 32 }}>
                    {photos.map(photo => (
                        <div key={photo.id} className="card" style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24 }}>
                            <a href={photo.photoUrl} target="_blank">
                                <img src={photo.photoUrl} style={{ width: '100%', borderRadius: 8, maxHeight: 300, objectFit: 'contain' }} />
                                <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Großansicht</span>
                            </a>
                            <div>
                                <h3 style={{ marginTop: 0 }}>{photo.truck.licensePlate}</h3>
                                <p style={{ color: 'var(--color-text-muted)' }}>
                                    Position: {photo.position} <br />
                                    Fahrer: {photo.driver?.name || 'Unbekannt'} <br />
                                    Datum: {new Date(photo.createdAt).toLocaleString()}
                                </p>

                                <form action={async (fd) => {
                                    'use server'
                                    await updatePhotoStatus(photo.id, fd.get('status') as string, fd.get('note') as string)
                                }} style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <textarea name="note" className="input" placeholder="Notiz für Historie (optional)" rows={2} />

                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button type="submit" name="status" value="OK" className="btn" style={{ backgroundColor: '#10B981', color: 'white', flex: 1 }}>In Ordnung</button>
                                        <button type="submit" name="status" value="CHECK" className="btn" style={{ backgroundColor: '#FBBF24', color: 'black', flex: 1 }}>Prüfen</button>
                                        <button type="submit" name="status" value="CRITICAL" className="btn" style={{ backgroundColor: '#EF4444', color: 'white', flex: 1 }}>Kritisch</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    )
}
