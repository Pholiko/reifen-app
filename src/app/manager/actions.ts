'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { hashPassword } from '@/lib/password'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Helper to verify ownership
async function verifyCompanyOwnership(companyId: string) {
    const session = await getSession()
    if (!session || session.role !== 'MANAGER' || session.companyId !== companyId) {
        throw new Error('Unauthorized')
    }
    return session
}

export async function createTruck(formData: FormData) {
    const session = await getSession()
    if (!session || !session.companyId) throw new Error('Unauthorized')

    const licensePlate = formData.get('licensePlate') as string
    const name = formData.get('name') as string

    await prisma.truck.create({
        data: {
            licensePlate,
            name,
            companyId: session.companyId
        }
    })

    revalidatePath('/manager')
}

export async function updateTruck(formData: FormData) {
    const id = formData.get('id') as string
    const licensePlate = formData.get('licensePlate') as string
    const name = formData.get('name') as string

    const truck = await prisma.truck.findUnique({ where: { id } })
    if (!truck) throw new Error('Not found')

    await verifyCompanyOwnership(truck.companyId)

    await prisma.truck.update({
        where: { id },
        data: { licensePlate, name }
    })

    revalidatePath('/manager')
    revalidatePath(`/manager/truck/${id}`)
    redirect(`/manager/truck/${id}`)
}

export async function deleteTruck(formData: FormData) {
    const id = formData.get('id') as string

    const truck = await prisma.truck.findUnique({ where: { id } })
    if (!truck) throw new Error('Not found')

    await verifyCompanyOwnership(truck.companyId)

    // Optional: Delete photos first if cascade not set?
    // SQLite usually needs cascade configured or manual cleanup.
    // For now assuming Prisma cascade or manual
    await prisma.tirePhoto.deleteMany({ where: { truckId: id } })
    await prisma.truck.delete({ where: { id } })

    revalidatePath('/manager')
    redirect('/manager')
}


export async function createDriver(formData: FormData) {
    const session = await getSession()
    if (!session || !session.companyId) throw new Error('Unauthorized')

    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    // Check unique email globally
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new Error('Email exists')

    const hashedPassword = await hashPassword(password)

    await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            role: 'DRIVER',
            companyId: session.companyId
        }
    })

    revalidatePath('/manager')
}

export async function updateDriver(formData: FormData) {
    const id = formData.get('id') as string
    const name = formData.get('name') as string
    const email = formData.get('email') as string

    const driver = await prisma.user.findUnique({ where: { id } })
    if (!driver || !driver.companyId) throw new Error('Not found')

    await verifyCompanyOwnership(driver.companyId)

    await prisma.user.update({
        where: { id },
        data: { name, email }
    })

    revalidatePath('/manager')
    redirect('/manager')
}

export async function deleteDriver(formData: FormData) {
    const id = formData.get('id') as string

    const driver = await prisma.user.findUnique({ where: { id } })
    if (!driver || !driver.companyId) throw new Error('Not found')

    await verifyCompanyOwnership(driver.companyId)

    // Untie photos from driver (set driverId null) or delete? 
    // Usually keep photos, but remove driver link.
    // BUT if we delete user, we might want to keep photo records.
    // Set driverId to null for existing photos
    await prisma.tirePhoto.updateMany({
        where: { driverId: id },
        data: { driverId: null }
    })

    await prisma.user.delete({ where: { id } })

    revalidatePath('/manager')
    redirect('/manager')
}
