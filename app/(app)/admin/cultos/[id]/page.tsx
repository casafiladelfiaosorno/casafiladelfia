import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { connection } from 'next/server'

export default async function CultoAsistentesPage({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias').select('role, iglesia_id').eq('profile_id', user.id).eq('activo', true).single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: culto } = await supabase
    .from('cultos').select('id, fecha, tipo, nombre')
    .eq('id', id).eq('iglesia_id', membresia.iglesia_id).single()

  if (!culto) notFound()

  const { data: asistencias } = await supabase
    .from('asistencias').select('id, created_at, profile_id')
    .eq('culto_id', id).order('created_at', { ascending: true })

  const profileIds = asistencias?.map(a => a.profile_id) ?? []
  const { data: perfiles } = profileIds.length > 0
    ? await supabase.from('profiles').select('id, nombre, apellido').in('id', profileIds)
    : { data: [] }

  const perfilesMap = Object.fromEntries((perfiles ?? []).map(p => [p.id, p]))

  const fecha = new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const total = asistencias?.length ?? 0

  const tipoBadge: Record<string, { label: string; color: string }> = {
    domingo: { label: 'Dominical', color: 'text-violet-600 bg-violet-50' },
    jueves:  { label: 'Jueves',    color: 'text-blue-600  bg-blue-50'   },
    especial:{ label: 'Especial',  color: 'text-amber-600 bg-amber-50'  },
  }
  const badge = tipoBadge[culto.tipo] ?? tipoBadge.especial

  return (
    <div className="min-h-screen bg-[#f5f5f7]">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <a href="/admin" className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M19 12H5M12 5l-7 7 7 7" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
            <div>
              <p className="text-sm font-semibold text-gray-900 leading-tight">{culto.nombre}</p>
              <p className="text-[10px] text-gray-400 capitalize leading-tight">{fecha}</p>
            </div>
          </div>
          <a href={`/admin/cultos/${id}/qr`}
            className="flex items-center gap-1.5 text-xs text-violet-600 font-medium border border-violet-200 rounded-lg px-2.5 py-1.5 hover:bg-violet-50 transition-colors">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.8"/>
              <path d="M14 14h2v2h-2zM18 14h3M14 18h2M18 18h3M14 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
            Ver QR
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-safe space-y-4">

        {/* Resumen */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${badge.color}`}>
                {badge.label}
              </span>
              <p className="text-4xl font-bold text-gray-900 mt-3">{total}</p>
              <p className="text-sm text-gray-400 mt-0.5">{total === 1 ? 'asistente' : 'asistentes'}</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="#7c3aed" strokeWidth="1.8" strokeLinecap="round"/>
                <circle cx="9" cy="7" r="4" stroke="#7c3aed" strokeWidth="1.8"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#7c3aed" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Lista */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-900">Registro de asistencia</p>
          </div>

          {total === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-400">Nadie ha marcado asistencia aún.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {asistencias!.map((a, i) => {
                const perfil = perfilesMap[a.profile_id] ?? null
                const nombre = perfil ? `${perfil.nombre} ${perfil.apellido}`.trim() : 'Desconocido'
                const iniciales = perfil
                  ? `${perfil.nombre?.[0] ?? ''}${perfil.apellido?.[0] ?? ''}`.toUpperCase()
                  : '?'
                const hora = new Date(a.created_at).toLocaleTimeString('es-CL', {
                  hour: '2-digit', minute: '2-digit',
                })
                const colors = ['from-violet-400 to-violet-600', 'from-blue-400 to-blue-600', 'from-emerald-400 to-emerald-600', 'from-amber-400 to-amber-600', 'from-pink-400 to-pink-600']
                const color = colors[i % colors.length]
                return (
                  <li key={a.id} className="flex items-center gap-3.5 px-5 py-3">
                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
                      <span className="text-[10px] font-bold text-white">{iniciales}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{nombre}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-gray-400">{hora}</span>
                      <span className="text-[10px] text-gray-300">#{i + 1}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  )
}
