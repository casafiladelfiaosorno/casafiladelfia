import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { aprobarSolicitud, rechazarSolicitud } from './actions'

export default async function SolicitudesPage({
  searchParams,
}: {
  searchParams: Promise<{ aprobada?: string; rechazada?: string; error?: string }>
}) {
  await connection()
  const params = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias').select('role, iglesia_id').eq('profile_id', user.id).eq('activo', true).single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: solicitudes } = await supabase
    .from('solicitudes_registro').select('*').order('created_at', { ascending: false })

  const pendientes = solicitudes?.filter(s => s.estado === 'pendiente') ?? []
  const procesadas = solicitudes?.filter(s => s.estado !== 'pendiente') ?? []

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
              <p className="text-sm font-semibold text-gray-900 leading-tight">Solicitudes</p>
              <p className="text-[10px] text-gray-400 leading-tight">{pendientes.length} pendiente{pendientes.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 pb-safe space-y-4">

        {/* Toast feedback */}
        {params.aprobada && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm text-emerald-800">Solicitud aprobada. Se envió un enlace al correo del miembro.</p>
          </div>
        )}
        {params.rechazada && (
          <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
            <p className="text-sm text-gray-600">Solicitud rechazada.</p>
          </div>
        )}
        {params.error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <p className="text-sm text-red-700">{params.error}</p>
          </div>
        )}

        {/* Pendientes */}
        <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">Pendientes de revisión</p>
            {pendientes.length > 0 && (
              <span className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                {pendientes.length}
              </span>
            )}
          </div>

          {pendientes.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-400">No hay solicitudes pendientes.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendientes.map((sol) => (
                <li key={sol.id} className="px-5 py-4">
                  {/* Info del solicitante */}
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-gray-500">
                        {`${sol.nombre?.[0] ?? ''}${sol.apellido?.[0] ?? ''}`.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">{sol.nombre} {sol.apellido}</p>
                      <p className="text-xs text-gray-500 truncate">{sol.email}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        {sol.rut && <p className="text-xs text-gray-400">RUT: {sol.rut}</p>}
                        {sol.telefono && <p className="text-xs text-gray-400">{sol.telefono}</p>}
                      </div>
                      <p className="text-[10px] text-gray-300 mt-1">
                        {new Date(sol.created_at).toLocaleDateString('es-CL', {
                          day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  {/* Botones - full width para fácil toque en mobile */}
                  <div className="flex gap-2 mt-3 ml-12">
                    <form action={aprobarSolicitud} className="flex-1">
                      <input type="hidden" name="solicitudId" value={sol.id} />
                      <button type="submit"
                        className="w-full h-10 text-sm bg-emerald-600 hover:bg-emerald-700 active:scale-[0.97] text-white font-semibold rounded-xl transition-all">
                        Aprobar
                      </button>
                    </form>
                    <form action={rechazarSolicitud} className="flex-1">
                      <input type="hidden" name="solicitudId" value={sol.id} />
                      <button type="submit"
                        className="w-full h-10 text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 active:scale-[0.97] rounded-xl transition-all">
                        Rechazar
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Historial */}
        {procesadas.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <p className="text-sm font-semibold text-gray-900">Historial</p>
            </div>
            <ul className="divide-y divide-gray-100">
              {procesadas.map((sol) => (
                <li key={sol.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                    <span className="text-[9px] font-bold text-gray-400">
                      {`${sol.nombre?.[0] ?? ''}${sol.apellido?.[0] ?? ''}`.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">{sol.nombre} {sol.apellido}</p>
                    <p className="text-xs text-gray-400 truncate">{sol.email}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    sol.estado === 'aprobada'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {sol.estado === 'aprobada' ? 'Aprobada' : 'Rechazada'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  )
}
