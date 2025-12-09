'use server'

import { prisma } from '@/lib/prisma'
import { verifyPassword } from '@/lib/password'
import { login } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function loginAction(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
        return { error: 'Bitte alle Felder ausfüllen.' }
    }

    const user = await prisma.user.findUnique({
        where: { email }
    })

    if (!user || !user.isActive) {
        return { error: 'Ungültige Anmeldedaten.' }
    }

    const isValid = await verifyPassword(password, user.password)

    if (!isValid) {
        return { error: 'Ungültige Anmeldedaten.' }
    }

    // Create Session
    await login(user.id, user.role, user.companyId)

    // Redirect based on role
    if (user.role === 'ADMIN') redirect('/admin')
    if (user.role === 'MANAGER') redirect('/manager')
    if (user.role === 'DRIVER') redirect('/driver')
}
