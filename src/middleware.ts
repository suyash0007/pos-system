import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export async function middleware(request: NextRequest) {
    const { supabaseResponse, user } = await updateSession(request)

    const url = new URL(request.url)
    const isLoginPage = url.pathname === '/login'
    const isDashboardPage = url.pathname.startsWith('/dashboard')
    const isPOSPage = url.pathname.startsWith('/pos')

    // If not logged in and trying to access protected pages
    if (!user && (isDashboardPage || isPOSPage)) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // If logged in and trying to access login page
    if (user && isLoginPage) {
        // We'd ideally check role here too, but for now just send to a default
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
