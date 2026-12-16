import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Next.js 16: file is "proxy.ts", function is "proxy" (not "middleware")
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh session — MUST call getUser() to keep session alive, NOT getSession()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Public paths that don't require auth
  const publicPaths = ['/login', '/registro', '/auth']
  // Accessible sin auth y sin redirigir a usuarios autenticados
  const semipublicPaths = ['/crear-contrasena', '/']

  const isPublicPath = publicPaths.some((p) => pathname.startsWith(p))
  const isSemipublicPath = semipublicPaths.some((p) => pathname.startsWith(p))

  // Redirect unauthenticated users to login
  if (!user && !isPublicPath && !isSemipublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect authenticated users away from auth pages (but NOT from semipublic)
  if (user && isPublicPath && !pathname.startsWith('/auth')) {
    const url = request.nextUrl.clone()
    url.pathname = '/asistencia'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    // Skip Next.js internals, static files and images
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
