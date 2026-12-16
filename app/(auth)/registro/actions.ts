'use server'

import { createClient } from '@/lib/supabase/server'

export async function registroAction(formData: FormData) {
  const nombre = formData.get('nombre') as string
  const apellido = formData.get('apellido') as string
  const email = formData.get('email') as string
  const rut = formData.get('rut') as string
  const telefono = formData.get('telefono') as string

  const supabase = await createClient()

  const { error } = await supabase
    .from('solicitudes_registro')
    .insert({ nombre, apellido, email, rut, telefono: telefono || null })

  if (error) {
    if (error.code === '23505') {
      return { error: 'Ya existe una solicitud con este correo o RUT.' }
    }
    return { error: 'No se pudo enviar la solicitud. Intenta de nuevo.' }
  }

  return null
}
