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
    .from('membresias')
    .select('role, iglesia_id')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: solicitudes } = await supabase
    .from('solicitudes_registro')
    .select('*')
    .order('created_at', { ascending: false })

  const pendientes = solicitudes?.filter(s => s.estado === 'pendiente') ?? []
  const procesadas = solicitudes?.filter(s => s.estado !== 'pendiente') ?? []

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <a href="/admin" className="text-blue-600 text-sm">← Admin</a>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Solicitudes de registro</h1>
            <p className="text-xs text-gray-500">{pendientes.length} pendientes</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {params.aprobada && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700">
            Solicitud aprobada. Se envió un enlace de acceso al correo del miembro.
          </div>
        )}
        {params.rechazada && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600">
            Solicitud rechazada.
          </div>
        )}
        {params.error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
            {params.error}
          </div>
        )}

        {/* Pendientes */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-700">Pendientes de revisión</p>
          </div>

          {pendientes.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">
              No hay solicitudes pendientes.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendientes.map((sol) => (
                <li key={sol.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">
                        {sol.nombre} {sol.apellido}
                      </p>
                      <p className="text-xs text-gray-500">{sol.email}</p>
                      {sol.rut && (
                        <p className="text-xs text-gray-500">RUT: {sol.rut}</p>
                      )}
                      {sol.telefono && (
                        <p className="text-xs text-gray-500">{sol.telefono}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(sol.created_at).toLocaleDateString('es-CL', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <form action={aprobarSolicitud}>
                        <input type="hidden" name="solicitudId" value={sol.id} />
                        <button
                          type="submit"
                          className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg w-full"
                        >
                          Aprobar
                        </button>
                      </form>
                      <form action={rechazarSolicitud}>
                        <input type="hidden" name="solicitudId" value={sol.id} />
                        <button
                          type="submit"
                          className="text-xs border border-gray-300 text-gray-600 hover:bg-gray-50 px-3 py-1.5 rounded-lg w-full"
                        >
                          Rechazar
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Historial */}
        {procesadas.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-sm font-medium text-gray-700">Historial</p>
            </div>
            <ul className="divide-y divide-gray-100">
              {procesadas.map((sol) => (
                <li key={sol.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-900">{sol.nombre} {sol.apellido}</p>
                    <p className="text-xs text-gray-500">{sol.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    sol.estado === 'aprobada'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}>
                    {sol.estado}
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
