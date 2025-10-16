import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = new Set<string>(['/healthcheck'])

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for Next.js internals, API routes, and static assets
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || pathname.startsWith('/static')) {
    return NextResponse.next()
  }

  // Allow public paths
  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next()
  }

  // Check if this is a client-side navigation (from same origin)
  const referer = request.headers.get('referer')
  const isClientNavigation = referer && referer.includes('localhost:4000')
  
  // For client-side navigation, trust that the client has a session
  // (AuthProvider on client will handle actual auth state)
  if (isClientNavigation) {
    return NextResponse.next()
  }

  const projectRef = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/^https?:\/\//, '').split('.')[0]
  const supabaseCookieName = projectRef ? `sb-${projectRef}-auth-token` : undefined
  
  // Check for session cookie - look for both the main auth token and any sb- prefixed cookies
  let hasSessionCookie = false
  if (supabaseCookieName) {
    const authCookie = request.cookies.get(supabaseCookieName)
    hasSessionCookie = Boolean(authCookie?.value)
  }
  
  // Fallback: check if ANY Supabase auth cookie exists (in case of cookie name changes)
  if (!hasSessionCookie) {
    const allCookies = request.cookies.getAll()
    hasSessionCookie = allCookies.some(cookie => 
      cookie.name.startsWith('sb-') && cookie.name.includes('auth-token')
    )
  }
  
  const hasTokenParams = request.nextUrl.searchParams.has('access_token') && request.nextUrl.searchParams.has('refresh_token')

  // Allow through if we have token params (SessionRestorer will handle it)
  if (hasTokenParams) {
    return NextResponse.next()
  }

  // Only redirect if we definitely don't have a session AND this is not client navigation
  if (!hasSessionCookie) {
    const redirectUrl = new URL('http://localhost:8000')
    redirectUrl.searchParams.set('redirect', request.nextUrl.href)
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico)|site.webmanifest).*)'],
}
