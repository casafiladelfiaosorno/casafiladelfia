import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: membresia } = await supabase
    .from('membresias')
    .select('role, iglesia_id')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) {
    redirect('/asistencia')
  }

  // Últimos cultos de la iglesia
  const { data: cultos } = await supabase
    .from('cultos')
    .select('id, fecha, tipo, nombre')
    .eq('iglesia_id', membresia.iglesia_id)
    .order('fecha', { ascending: false })
    .limit(10)

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Administración</h1>
            <p className="text-xs text-gray-500 capitalize">{membresia.role}</p>
          </div>
          <a href="/asistencia" className="text-sm text-blue-600">← Inicio</a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Acciones rápidas */}
        <div className="grid grid-cols-2 gap-3">
          <a
            href="/admin/cultos/nuevo"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-4 text-center transition-colors"
          >
            <p className="text-2xl mb-1">＋</p>
            <p className="font-semibold text-sm">Nuevo culto</p>
          </a>
          <a
            href="/admin/solicitudes"
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors"
          >
            <p className="text-2xl mb-1">👥</p>
            <p className="font-semibold text-sm text-gray-700">Solicitudes</p>
            <p className="text-xs mt-1 text-gray-400">Nuevos miembros</p>
          </a>
        </div>

        {/* Lista de cultos */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">Cultos recientes</p>
            <a href="/admin/cultos/nuevo" className="text-xs text-blue-600">+ Agregar</a>
          </div>
          {cultos && cultos.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {cultos.map((culto) => {
                const fecha = new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
                  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
                })
                return (
                  <li key={culto.id} className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{culto.nombre}</p>
                      <p className="text-xs text-gray-500 capitalize">{fecha}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">
                        {culto.tipo}
                      </span>
                      <a
                        href={`/admin/cultos/${culto.id}`}
                        className="text-xs text-gray-600 hover:underline"
                      >
                        Ver
                      </a>
                      <a
                        href={`/admin/cultos/${culto.id}/qr`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        QR
                      </a>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">
              No hay cultos aún.{' '}
              <a href="/admin/cultos/nuevo" className="text-blue-600">Crear el primero</a>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
