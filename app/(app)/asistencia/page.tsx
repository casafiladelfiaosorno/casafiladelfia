import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { marcarAsistencia } from './actions'
import { connection } from 'next/server'
import { logoutAction } from '@/app/(auth)/logout/actions'

export default async function AsistenciaPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: membresia }, { data: profile }] = await Promise.all([
    supabase.from('membresias').select('iglesia_id, role').eq('profile_id', user.id).eq('activo', true).single(),
    supabase.from('profiles').select('nombre, apellido').eq('id', user.id).single(),
  ])

  if (!membresia) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-sm w-full text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Cuenta en proceso</h1>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">
              Tu cuenta fue creada pero aún no está vinculada a una iglesia. Contacta al administrador.
            </p>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    )
  }

  const { data: iglesia } = await supabase.from('iglesias').select('nombre').eq('id', membresia.iglesia_id).single()

  const hoy = new Date().toISOString().split('T')[0]
  const { data: culto } = await supabase
    .from('cultos').select('id, fecha, tipo, nombre')
    .eq('iglesia_id', membresia.iglesia_id)
    .gte('fecha', hoy).order('fecha', { ascending: true }).limit(1).single()

  let yaAsistio = false
  let totalAsistentes = 0
  if (culto) {
    const [{ data: asistencia }, { count }] = await Promise.all([
      supabase.from('asistencias').select('id').eq('culto_id', culto.id).eq('profile_id', user.id).single(),
      supabase.from('asistencias').select('*', { count: 'exact', head: true }).eq('culto_id', culto.id),
    ])
    yaAsistio = !!asistencia
    totalAsistentes = count ?? 0
  }

  const nombreCompleto = profile ? `${profile.nombre} ${profile.apellido}`.trim() : user.email ?? ''
  const primerNombre = profile?.nombre ?? nombreCompleto.split(' ')[0]

  const fechaCulto = culto
    ? new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
        weekday: 'long', day: 'numeric', month: 'long',
      })
    : null

  const roleLabel: Record<string, string> = {
    pastor: 'Pastor', pastora: 'Pastora', lider_coord: 'Líder Coordinador',
    lider_recep: 'Líder Recepción', lider_prod: 'Líder Producción',
    lider_logis: 'Líder Logística', lider_tec: 'Líder Técnico',
    lider_creat: 'Líder Creativo', lider_kids: 'Líder Kids', asistente: 'Asistente',
  }

  const esAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep'].includes(membresia.role)

  const tipoBadge: Record<string, { label: string; color: string }> = {
    domingo: { label: 'Dominical', color: 'text-violet-600 bg-violet-50' },
    jueves:  { label: 'Jueves',    color: 'text-blue-600  bg-blue-50'   },
    especial:{ label: 'Especial',  color: 'text-amber-600 bg-amber-50'  },
  }
  const badge = culto ? (tipoBadge[culto.tipo] ?? tipoBadge.especial) : null

  return (
    <div className="min-h-screen bg-[#f5f5f7]">

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-sm font-semibold text-gray-900">Casa Filadelfia</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-medium text-gray-800 leading-tight">{primerNombre}</p>
              <p className="text-[10px] text-gray-400">{roleLabel[membresia.role] ?? membresia.role}</p>
            </div>
            <form action={logoutAction}>
              <button type="submit" title="Cerrar sesión"
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" stroke="#6b7280" strokeWidth="2" strokeLinecap="round"/>
                  <polyline points="16 17 21 12 16 7" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="21" y1="12" x2="9" y2="12" stroke="#6b7280" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-safe space-y-4">

        {culto ? (
          <>
            {/* Tarjeta culto */}
            <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">

              {/* Top bar */}
              <div className="px-5 pt-5 pb-4 border-b border-gray-100">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase ${badge!.color}`}>
                      {badge!.label}
                    </span>
                    <h2 className="text-xl font-bold text-gray-900 mt-2 leading-tight">
                      {culto.nombre ?? 'Culto'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5 capitalize">{fechaCulto}</p>
                  </div>
                  {yaAsistio && (
                    <div className="shrink-0 w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center animate-scale-pop">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                          strokeDasharray="30" strokeDashoffset="0" style={{ animation: 'check-draw 0.4s ease 0.1s both' }} />
                      </svg>
                    </div>
                  )}
                </div>
              </div>

              {/* Contador */}
              <div className="px-5 py-4 flex items-center gap-3 border-b border-gray-100">
                <div className="flex -space-x-1">
                  {[...Array(Math.min(totalAsistentes, 3))].map((_, i) => (
                    <div key={i} className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 border-2 border-white" />
                  ))}
                  {totalAsistentes > 3 && (
                    <div className="w-6 h-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                      <span className="text-[8px] font-bold text-gray-500">+{totalAsistentes - 3}</span>
                    </div>
                  )}
                </div>
                <div>
                  <span className="text-2xl font-bold text-gray-900">{totalAsistentes}</span>
                  <span className="text-sm text-gray-400 ml-1.5">
                    {totalAsistentes === 1 ? 'persona presente' : 'personas presentes'}
                  </span>
                </div>
              </div>

              {/* Acción */}
              <div className="px-5 py-4">
                {yaAsistio ? (
                  <div className="flex items-center gap-3 bg-emerald-50 rounded-xl px-4 py-3.5 border border-emerald-100">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-800">Asistencia registrada</p>
                      <p className="text-xs text-emerald-600">¡Gracias por estar aquí hoy!</p>
                    </div>
                  </div>
                ) : (
                  <form action={marcarAsistencia.bind(null, culto.id)}>
                    <button type="submit"
                      className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white font-semibold text-sm tracking-wide transition-all duration-150 shadow-[0_2px_8px_rgba(124,58,237,0.3)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.4)] flex items-center justify-center gap-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Marcar asistencia
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Panel admin */}
            {esAdmin && (
              <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm p-4">
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-gray-400 mb-3 px-1">Administración</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <a href="/admin"
                    className="group flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-violet-50 hover:border-violet-100 border border-transparent transition-all">
                    <div className="w-8 h-8 rounded-lg bg-white group-hover:bg-violet-100 shadow-sm flex items-center justify-center transition-colors shrink-0">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-violet-700 transition-colors">Panel admin</span>
                  </a>
                  <a href="/admin/cultos/nuevo"
                    className="group flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-violet-50 hover:border-violet-100 border border-transparent transition-all">
                    <div className="w-8 h-8 rounded-lg bg-white group-hover:bg-violet-100 shadow-sm flex items-center justify-center transition-colors shrink-0">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="9" stroke="#6b7280" strokeWidth="1.8"/>
                        <path d="M12 8v8M8 12h8" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-violet-700 transition-colors">Nuevo culto</span>
                  </a>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Sin culto programado */
          <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm">
            <div className="px-5 py-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto">
                <svg className="w-7 h-7 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-700">Sin culto programado</p>
                <p className="text-sm text-gray-400 mt-0.5">El próximo culto aparecerá aquí automáticamente.</p>
              </div>
              {esAdmin && (
                <a href="/admin/cultos/nuevo"
                  className="inline-flex items-center gap-1.5 text-sm text-violet-600 font-medium hover:underline mt-2">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Crear culto
                </a>
              )}
            </div>
            {esAdmin && (
              <div className="border-t border-gray-100 px-5 py-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <a href="/admin" className="group flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-violet-50 border border-transparent transition-all">
                    <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                        <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="#6b7280" strokeWidth="1.8"/>
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-violet-700">Panel admin</span>
                  </a>
                  <a href="/admin/cultos/nuevo" className="group flex items-center gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-violet-50 border border-transparent transition-all">
                    <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="9" stroke="#6b7280" strokeWidth="1.8"/>
                        <path d="M12 8v8M8 12h8" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-700 group-hover:text-violet-700">Nuevo culto</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Info iglesia */}
        <p className="text-center text-[11px] text-gray-300">{iglesia?.nombre ?? 'Casa Filadelfia'} · v1.0</p>
      </main>
    </div>
  )
}
