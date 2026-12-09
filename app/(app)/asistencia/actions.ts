'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function marcarAsistencia(cultoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('asistencias')
    .insert({ culto_id: cultoId, profile_id: user.id, metodo: 'manual' })

  if (error && error.code !== '23505') { // 23505 = unique violation (ya marcó)
    return { error: error.message }
  }

  revalidatePath('/asistencia')
  return { ok: true }
}
