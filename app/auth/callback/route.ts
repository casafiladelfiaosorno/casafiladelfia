import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/asistencia'

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Crear perfil y membresía para nuevos miembros si no existen
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const meta = user.user_metadata as {
          nombre?: string
          apellido?: string
          telefono?: string
          iglesia_id?: string
        }

        // Verificar si ya tiene perfil
        const { data: perfil } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .maybeSingle()

        if (!perfil && meta.nombre) {
          // Crear perfil con datos del formulario de registro
          const { error: perfilError } = await supabase.from('profiles').insert({
            id: user.id,
            nombre: meta.nombre,
            apellido: meta.apellido ?? '',
            telefono: meta.telefono ?? null,
            consentimiento_datos: true,
            consentimiento_fecha: new Date().toISOString(),
          })

          if (perfilError) {
            // Si no se pudo crear el perfil, redirigir a login con error claro
            return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent('No se pudo crear tu perfil. Contacta al administrador.')}`)
          }

          // Crear membresía si se conoce la iglesia
          if (meta.iglesia_id) {
            await supabase.from('membresias').insert({
              profile_id: user.id,
              iglesia_id: meta.iglesia_id,
              role: 'asistente',
              estado: 'nuevo',
              activo: true,
            })
          }
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`)
}
