'use client'
import { createCompany } from '../../actions'

export default function NewCompanyPage() {
    return (
        <main className="container" style={{ paddingTop: 32, maxWidth: 600 }}>
            <h1 className="title">Neues Unternehmen</h1>
            <form action={createCompany} className="card">
                <div className="form-group">
                    <label className="label">Name</label>
                    <input name="name" required className="input" />
                </div>
                <div className="form-group">
                    <label className="label">Adresse</label>
                    <input name="address" className="input" />
                </div>
                <div className="form-group">
                    <label className="label">Kontakt E-Mail</label>
                    <input name="email" type="email" className="input" />
                </div>
                <button className="btn btn-primary">Erstellen</button>
            </form>
        </main>
    )
}
