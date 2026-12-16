import { createClient } from '@/lib/supabase/server'
import BottomNav from '@/components/BottomNav'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data: membresia } = await supabase
      .from('membresias')
      .select('role')
      .eq('profile_id', user.id)
      .eq('activo', true)
      .single()

    const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
    isAdmin = !!(membresia && rolesAdmin.includes(membresia.role))
  }

  return (
    <>
      <div style={{ paddingBottom: 'calc(72px + env(safe-area-inset-bottom))' }}>
        {children}
      </div>
      <BottomNav isAdmin={isAdmin} />
    </>
  )
}
