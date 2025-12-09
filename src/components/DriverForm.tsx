'use client'

import { useState } from 'react'
import { uploadTirePhoto } from '@/app/actions'

export default function DriverForm({ trucks }: { trucks: any[] }) {
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        setSuccess(false)
        try {
            await uploadTirePhoto(formData)
            setSuccess(true)
            const form = document.querySelector('form') as HTMLFormElement
            form?.reset()
            // reload page to update history list?
            // window.location.reload() -> might be too aggressive. Next.js revalidatePath should handle it if this is a server component parent? 
            // But we are client.
        } catch (e: any) {
            console.error(e)
            alert(`Fehler: ${e.message || 'Unbekannter Fehler'}`)
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="card" style={{ textAlign: 'center', borderColor: 'var(--color-success)' }}>
                <h3 style={{ color: 'var(--color-success)', marginBottom: 8 }}>Erfolgreicher Upload</h3>
                <p style={{ marginBottom: 16 }}>Ihr Foto ist im System eingegangen und wird vom Flottenmanager beurteilt.</p>
                <button
                    className="btn btn-primary"
                    onClick={() => { setSuccess(false); window.location.reload(); }}
                >
                    Weiteres Foto
                </button>
            </div>
        )
    }

    return (
        <form action={handleSubmit} className="card">
            <div className="form-group">
                <label htmlFor="truckId" className="label">Fahrzeug wählen</label>
                <select name="truckId" id="truckId" required className="input">
                    <option value="">-- Bitte wählen --</option>
                    {trucks.map(t => (
                        <option key={t.id} value={t.id}>{t.licensePlate} ({t.name})</option>
                    ))}
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="position" className="label">Reifenposition</label>
                <select name="position" id="position" className="input" defaultValue="Vorne Links">
                    <option value="Vorne Links">Vorne Links</option>
                    <option value="Vorne Rechts">Vorne Rechts</option>
                    <option value="Hinten Links">Hinten Links</option>
                    <option value="Hinten Rechts">Hinten Rechts</option>
                    <option value="Ersatzrad">Ersatzrad</option>
                </select>
            </div>

            <div className="form-group">
                <label htmlFor="photo" className="label">Foto</label>
                <input
                    type="file"
                    name="photo"
                    id="photo"
                    accept="image/*"
                    capture="environment"
                    required
                    className="input"
                    style={{ paddingTop: 8 }}
                />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? 'Wird hochgeladen...' : 'Foto senden'}
            </button>
        </form>
    )
}
