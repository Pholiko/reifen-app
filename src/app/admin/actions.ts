'use server'

import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/password'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createCompany(formData: FormData) {
    const name = formData.get('name') as string
    const address = formData.get('address') as string
    const email = formData.get('email') as string

    await prisma.company.create({
        data: { name, address, email }
    })

    revalidatePath('/admin')
    redirect('/admin')
}

export async function updateCompany(formData: FormData) {
    const id = formData.get('id') as string
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const address = formData.get('address') as string

    await prisma.company.update({
        where: { id },
        data: { name, email, address }
    })

    revalidatePath(`/admin/companies/${id}`)
    revalidatePath('/admin')
}


export async function createManager(formData: FormData) {
    const companyId = formData.get('companyId') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const name = formData.get('name') as string

    // Validate unique email
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new Error('Email existiert bereits')

    const hashedPassword = await hashPassword(password)

    await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name,
            role: 'MANAGER',
            companyId
        }
    })

    revalidatePath(`/admin/companies/${companyId}`)
}

export async function updateUser(formData: FormData) {
    const id = formData.get('id') as string
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    // Password update could be optional, handled separately or here if provided

    // Check email uniqueness if changed? 
    // keeping it simple for now, relying on unique constraint error

    await prisma.user.update({
        where: { id },
        data: { name, email }
    })

    // Determine where to redirect based on role or context? 
    // We can't easy know the previous page here without passing it.
    // For now, revalidate general paths.

    revalidatePath('/admin') // Broad revalidation
}

export async function deleteUser(formData: FormData) {
    const id = formData.get('id') as string
    if (!id) return

    // Optional: prevent deleting self or last admin?

    await prisma.user.delete({ where: { id } })

    // Attempt to parse referrer/context to redirect correctly? 
    // Usually redirecting to the company list or admin dashboard is safe
    redirect('/admin')
}
