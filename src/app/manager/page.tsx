import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import DashboardClient from './DashboardClient'

export const dynamic = 'force-dynamic'

export default async function ManagerPage() {
    const session = await getSession()
    if (!session || !session.companyId) redirect('/login')

    const companyId = session.companyId

    // Get Company Name
    const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { name: true }
    })

    // Get Trucks with latest photo (for status)
    const trucks = await prisma.truck.findMany({
        where: { companyId },
        include: {
            _count: { select: { photos: true } },
            photos: { orderBy: { createdAt: 'desc' }, take: 1 }
        },
        orderBy: { updatedAt: 'desc' }
    })

    // Get drivers
    const drivers = await prisma.user.findMany({
        where: { companyId, role: 'DRIVER' }
    })

    // Count New Photos for KPI
    const newPhotosCount = await prisma.tirePhoto.count({
        where: { truck: { companyId }, status: 'NEW' }
    })

    return (
        <DashboardClient
            companyName={company?.name || 'Firma'}
            trucks={trucks}
            drivers={drivers}
            newPhotosCount={newPhotosCount}
        />
    )
}
