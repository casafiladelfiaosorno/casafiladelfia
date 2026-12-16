import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias').select('role, iglesia_id').eq('profile_id', user.id).eq('activo', true).single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: cultos } = await supabase
    .from('cultos').select('id, fecha, tipo, nombre')
    .eq('iglesia_id', membresia.iglesia_id)
    .order('fecha', { ascending: false }).limit(10)

  const { count: pendientes } = await supabase
    .from('solicitudes_registro').select('*', { count: 'exact', head: true }).eq('estado', 'pendiente')

  const roleLabel: Record<string, string> = {
    pastor: 'Pastor', pastora: 'Pastora', lider_coord: 'Líder Coordinador', lider_recep: 'Líder Recepción',
  }

  const tipoBadge: Record<string, { label: string; color: string }> = {
    domingo: { label: 'Dominical', color: 'text-violet-600 bg-violet-50' },
    jueves:  { label: 'Jueves',    color: 'text-blue-600  bg-blue-50'   },
    especial:{ label: 'Especial',  color: 'text-amber-600 bg-amber-50'  },
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7]">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <a href="/asistencia" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M19 12H5M12 5l-7 7 7 7" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
            <span className="text-sm font-semibold text-gray-900">Administración</span>
          </div>
          <span className="text-xs text-gray-400 capitalize">{roleLabel[membresia.role] ?? membresia.role}</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Acciones rápidas */}
        <div className="grid grid-cols-2 gap-3">
          <a href="/admin/cultos/nuevo"
            className="bg-violet-600 hover:bg-violet-700 active:scale-[0.98] rounded-2xl p-5 transition-all shadow-[0_2px_8px_rgba(124,58,237,0.25)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.35)]">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center mb-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.8"/>
                <path d="M12 8v8M8 12h8" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-white font-semibold text-sm">Nuevo culto</p>
            <p className="text-white/60 text-xs mt-0.5">Programar servicio</p>
          </a>

          <a href="/admin/solicitudes"
            className="relative bg-white hover:bg-gray-50 active:scale-[0.98] rounded-2xl p-5 border border-gray-200/60 shadow-sm transition-all">
            {pendientes !== null && pendientes > 0 && (
              <span className="absolute top-3.5 right-3.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                {pendientes}
              </span>
            )}
            <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center mb-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
                <circle cx="9" cy="7" r="4" stroke="#6b7280" strokeWidth="1.8"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-gray-900 font-semibold text-sm">Solicitudes</p>
            <p className="text-gray-400 text-xs mt-0.5">
              {pendientes ? `${pendientes} pendiente${pendientes > 1 ? 's' : ''}` : 'Sin pendientes'}
            </p>
          </a>
        </div>

        {/* Lista de cultos */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Cultos recientes</p>
            <a href="/admin/cultos/nuevo" className="text-xs text-violet-600 font-medium hover:underline">+ Nuevo</a>
          </div>

          {cultos && cultos.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {cultos.map((culto) => {
                const fecha = new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
                  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
                })
                const badge = tipoBadge[culto.tipo] ?? tipoBadge.especial
                return (
                  <li key={culto.id}>
                    <a href={`/admin/cultos/${culto.id}`}
                      className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors group">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-md ${badge.color}`}>
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 truncate">{culto.nombre}</p>
                        <p className="text-xs text-gray-400 capitalize">{fecha}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={`/admin/cultos/${culto.id}/qr`}
                          onClick={e => e.stopPropagation()}
                          className="text-xs text-violet-600 hover:underline font-medium">QR</a>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-gray-300 group-hover:text-gray-400 transition-colors">
                          <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </a>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center">
              <p className="text-sm text-gray-400">No hay cultos aún.</p>
              <a href="/admin/cultos/nuevo" className="text-sm text-violet-600 font-medium hover:underline mt-1 inline-block">
                Crear el primero
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
