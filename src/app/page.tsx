import Link from 'next/link'

export default function Home() {
  return (
    <main className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', textAlign: 'center' }}>
      <h1 className="title" style={{ fontSize: '3rem', marginBottom: 16 }}>Reifen App V2</h1>
      <p className="subtitle" style={{ maxWidth: 600 }}>Unternehmenslösung für Reifenmanagement.</p>

      <div style={{ marginTop: 32 }}>
        <Link href="/login" className="btn btn-primary" style={{ padding: '12px 32px', fontSize: '1.2rem' }}>
          Zum Login
        </Link>
      </div>

      <p style={{ marginTop: 32, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
        Admin Login: admin@test.com / password123
      </p>
    </main>
  )
}
