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
    .from('membresias')
    .select('role, iglesia_id')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  const { data: culto } = await supabase
    .from('cultos')
    .select('id, fecha, tipo, nombre')
    .eq('id', id)
    .eq('iglesia_id', membresia.iglesia_id)
    .single()

  if (!culto) notFound()

  // Asistencias sin join (evita problemas de RLS en joins anidados)
  const { data: asistencias } = await supabase
    .from('asistencias')
    .select('id, created_at, profile_id')
    .eq('culto_id', id)
    .order('created_at', { ascending: true })

  // Perfiles separados
  const profileIds = asistencias?.map(a => a.profile_id) ?? []
  const { data: perfiles } = profileIds.length > 0
    ? await supabase
        .from('profiles')
        .select('id, nombre, apellido')
        .in('id', profileIds)
    : { data: [] }

  const perfilesMap = Object.fromEntries((perfiles ?? []).map(p => [p.id, p]))

  const fecha = new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const total = asistencias?.length ?? 0

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <a href="/admin" className="text-blue-600 text-sm">← Admin</a>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{culto.nombre}</h1>
            <p className="text-xs text-gray-500 capitalize">{fecha}</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Resumen */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Total asistentes</p>
            <p className="text-4xl font-bold text-blue-600">{total}</p>
          </div>
          <a
            href={`/admin/cultos/${id}/qr`}
            className="text-sm text-blue-600 border border-blue-200 rounded-lg px-3 py-2 hover:bg-blue-50"
          >
            Ver QR
          </a>
        </div>

        {/* Lista */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-700">Registro de asistencia</p>
          </div>

          {total === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">
              Nadie ha marcado asistencia aún.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {asistencias!.map((a, i) => {
                const perfil = perfilesMap[a.profile_id] ?? null
                const nombre = perfil
                  ? `${perfil.nombre} ${perfil.apellido}`.trim()
                  : 'Desconocido'
                const hora = new Date(a.created_at).toLocaleTimeString('es-CL', {
                  hour: '2-digit', minute: '2-digit',
                })
                return (
                  <li key={a.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-5 text-right">{i + 1}</span>
                      <span className="text-sm font-medium text-gray-900">{nombre}</span>
                    </div>
                    <span className="text-xs text-gray-400">{hora}</span>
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
