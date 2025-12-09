'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { getSession } from '@/lib/auth'

export async function uploadTirePhoto(formData: FormData) {
    try {
        const session = await getSession()
        if (!session || !session.userId || !session.companyId) {
            throw new Error('Nicht angemeldet')
        }

        const file = formData.get('photo') as File
        const truckId = formData.get('truckId') as string // Now ID, not license plate string
        const position = formData.get('position') as string

        if (!file || !truckId) {
            throw new Error('Missing required fields')
        }

        // Verify truck belongs to company
        const truck = await prisma.truck.findUnique({
            where: { id: truckId }
        })

        if (!truck || truck.companyId !== session.companyId) {
            throw new Error('Ungültiger LKW')
        }

        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Ensure uploads directory exists
        const uploadDir = join(process.cwd(), 'public', 'uploads')
        await mkdir(uploadDir, { recursive: true })

        // Save file
        const filename = `${Date.now()}-${file.name.replace(/[^a-z0-9.]/gi, '_')}` // Sanitize filename
        const filepath = join(uploadDir, filename)
        await writeFile(filepath, buffer)

        const photoUrl = `/uploads/${filename}`

        console.log(`[Action] Processing upload for truck: ${truck.licensePlate} by user ${session.userId}`)

        // Save record
        await prisma.tirePhoto.create({
            data: {
                photoUrl,
                truckId: truck.id,
                driverId: session.userId,
                position,
            },
        })

        revalidatePath('/manager')
        revalidatePath(`/manager/truck/${truck.id}`)
        revalidatePath('/driver')

        return { success: true }
    } catch (error: any) {
        console.error('[Action Error]', error)
        throw new Error(error.message || 'Server-side processing failed')
    }
}
