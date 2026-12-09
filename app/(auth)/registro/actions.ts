'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function registroAction(formData: FormData) {
  const nombre = (formData.get('nombre') as string)?.trim()
  const apellido = (formData.get('apellido') as string)?.trim()
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const rut = (formData.get('rut') as string)?.trim() || null
  const telefono = (formData.get('telefono') as string)?.trim() || null
  const consentimiento = formData.get('consentimiento') === 'on'

  if (!nombre || !apellido || !email) {
    redirect('/registro?error=Nombre%2C+apellido+y+correo+son+requeridos')
  }
  if (!consentimiento) {
    redirect('/registro?error=Debes+aceptar+el+uso+de+tus+datos')
  }

  const cookieStore = await cookies()
  // Usamos el cliente de Supabase sin autenticación (anon key) para insertar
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

  // Verificar si ya existe una solicitud pendiente o aprobada con ese correo
  const { data: existente } = await supabase
    .from('solicitudes_registro')
    .select('id, estado')
    .eq('email', email)
    .in('estado', ['pendiente', 'aprobada'])
    .maybeSingle()

  if (existente) {
    if (existente.estado === 'aprobada') {
      redirect('/registro?error=Tu+solicitud+ya+fue+aprobada.+Revisa+tu+correo+para+el+enlace+de+acceso.')
    }
    redirect('/registro?error=Ya+existe+una+solicitud+pendiente+con+ese+correo')
  }

  const { error } = await supabase
    .from('solicitudes_registro')
    .insert({ nombre, apellido, email, rut, telefono, consentimiento })

  if (error) {
    if (error.code === '23505') {
      redirect('/registro?error=Ya+existe+una+solicitud+con+ese+correo')
    }
    redirect(`/registro?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/registro?enviada=1')
}
