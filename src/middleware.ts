import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/auth'

export async function middleware(request: NextRequest) {
    const session = request.cookies.get('session')?.value

    let currentUser = null
    if (session) {
        try {
            currentUser = await decrypt(session)
        } catch { }
    }

    const { pathname } = request.nextUrl

    // 1. Protected Admin Routes
    if (pathname.startsWith('/admin')) {
        if (!currentUser || currentUser.role !== 'ADMIN') {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    // 2. Protected Manager Routes
    if (pathname.startsWith('/manager')) {
        if (!currentUser || (currentUser.role !== 'MANAGER' && currentUser.role !== 'ADMIN')) {
            // Allow Admin to access Manager views? Maybe not necessary, but good for debugging. 
            // For strict separation: if (currentUser.role !== 'MANAGER')
            if (currentUser.role !== 'MANAGER' && currentUser.role !== 'ADMIN') {
                return NextResponse.redirect(new URL('/login', request.url))
            }
        }
    }

    // 3. Protected Driver Routes
    if (pathname.startsWith('/driver')) {
        if (!currentUser || (currentUser.role !== 'DRIVER' && currentUser.role !== 'ADMIN')) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    // 4. Redirect logged-in users from Login page
    if (pathname === '/login' && currentUser) {
        if (currentUser.role === 'ADMIN') return NextResponse.redirect(new URL('/admin', request.url))
        if (currentUser.role === 'MANAGER') return NextResponse.redirect(new URL('/manager', request.url))
        if (currentUser.role === 'DRIVER') return NextResponse.redirect(new URL('/driver', request.url))
    }

    // 5. Redirect root to login (or landing)
    // Currently root is Landing. Let's keep it open but maybe add a Login button if not logged in.

    return NextResponse.next()
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
