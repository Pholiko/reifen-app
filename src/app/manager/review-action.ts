'use server'

import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

// ... existing actions ...

export async function updatePhotoStatus(photoId: string, status: string, note?: string) {
    const session = await getSession()
    if (!session || session.role !== 'MANAGER' || !session.companyId) throw new Error('Unauthorized')

    // Verify photo belongs to company
    const photo = await prisma.tirePhoto.findUnique({
        where: { id: photoId },
        include: { truck: true }
    })

    if (!photo || photo.truck.companyId !== session.companyId) {
        throw new Error('Not found or unauthorized')
    }

    await prisma.tirePhoto.update({
        where: { id: photoId },
        data: { status, note }
    })

    revalidatePath('/manager')
    revalidatePath('/manager/review')
    revalidatePath(`/manager/truck/${photo.truckId}`)
}
