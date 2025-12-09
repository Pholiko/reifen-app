'use client'

import { useActionState } from 'react'
import { loginAction } from './actions'

// NOTE: using useActionState (new hook in React 19/Next 14+) - or stick to simple form submission for stability
// Let's stick to simple form for now to avoid experimental hook issues if not fully stable in this version.
import { useState } from 'react'

export default function LoginPage() {
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        setError('')
        try {
            const res = await loginAction(formData)
            if (res?.error) {
                setError(res.error)
            }
        } catch (e) {
            setError('Ein unerwarteter Fehler ist aufgetreten.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            <h1 className="title">Login</h1>
            <form action={handleSubmit} className="card" style={{ width: '100%', maxWidth: 400 }}>
                <div className="form-group">
                    <label className="label">E-Mail</label>
                    <input name="email" type="email" required className="input" placeholder="admin@test.com" />
                </div>
                <div className="form-group">
                    <label className="label">Passwort</label>
                    <input name="password" type="password" required className="input" placeholder="password123" />
                </div>

                {error && <p style={{ color: 'var(--color-error)', marginBottom: 16 }}>{error}</p>}

                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                    {loading ? 'Laden...' : 'Anmelden'}
                </button>
            </form>
        </main>
    )
}
