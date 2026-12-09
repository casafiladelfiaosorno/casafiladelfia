'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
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
}

export async function aprobarSolicitud(formData: FormData) {
  const solicitudId = formData.get('solicitudId') as string
  const supabase = await getSupabase()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias')
    .select('iglesia_id, role')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: sol } = await supabase
    .from('solicitudes_registro')
    .select('*')
    .eq('id', solicitudId)
    .eq('estado', 'pendiente')
    .single()

  if (!sol) redirect('/admin/solicitudes?error=Solicitud+no+encontrada')

  // Marcar como aprobada
  await supabase
    .from('solicitudes_registro')
    .update({ estado: 'aprobada' })
    .eq('id', solicitudId)

  // Obtener redirect URL dinámica
  const headersList = await headers()
  const host = headersList.get('host') ?? 'localhost:3000'
  const proto = host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https'
  const emailRedirectTo = `${proto}://${host}/auth/callback`

  // Enviar magic link para que el nuevo miembro cree su sesión
  // Al completar el login, el trigger de Supabase creará su profile
  await supabase.auth.signInWithOtp({
    email: sol.email,
    options: {
      emailRedirectTo,
      data: {
        nombre: sol.nombre,
        apellido: sol.apellido,
        telefono: sol.telefono ?? '',
        iglesia_id: membresia.iglesia_id,
      },
    },
  })

  redirect('/admin/solicitudes?aprobada=1')
}

export async function rechazarSolicitud(formData: FormData) {
  const solicitudId = formData.get('solicitudId') as string
  const supabase = await getSupabase()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias')
    .select('role')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  await supabase
    .from('solicitudes_registro')
    .update({ estado: 'rechazada' })
    .eq('id', solicitudId)

  redirect('/admin/solicitudes?rechazada=1')
}
