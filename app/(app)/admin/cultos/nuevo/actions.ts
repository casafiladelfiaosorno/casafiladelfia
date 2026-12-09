'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function crearCulto(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const fecha = (formData.get('fecha') as string)?.trim()
  const tipo = formData.get('tipo') as string
  const nombreInput = ((formData.get('nombre') as string) ?? '').trim()

  if (!fecha) redirect('/admin/cultos/nuevo?error=La+fecha+es+requerida')

  const nombreDefaults: Record<string, string> = {
    domingo: 'Culto Dominical',
    jueves: 'Culto de Jueves',
    especial: 'Culto Especial',
  }
  const nombre = nombreInput || nombreDefaults[tipo] || 'Culto'

  // Obtener iglesia_id de la membresía activa
  const { data: membresia } = await supabase
    .from('membresias')
    .select('iglesia_id')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  if (!membresia) {
    redirect('/admin?error=Sin+membres%C3%ADa+activa')
  }

  const { error } = await supabase
    .from('cultos')
    .insert({ iglesia_id: membresia.iglesia_id, fecha, tipo, nombre })

  if (error) {
    if (error.code === '23505') {
      redirect('/admin/cultos/nuevo?error=Ya+existe+un+culto+para+esa+fecha.')
    }
    redirect(`/admin/cultos/nuevo?error=${encodeURIComponent(error.message)}`)
  }

  redirect('/admin')
}
