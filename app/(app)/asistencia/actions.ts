'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function marcarAsistencia(cultoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { error } = await supabase
    .from('asistencias')
    .insert({ culto_id: cultoId, profile_id: user.id, metodo: 'manual' })

  if (error && error.code !== '23505') { // 23505 = unique violation (ya marcó)
    redirect(`/asistencia?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/asistencia')
}
