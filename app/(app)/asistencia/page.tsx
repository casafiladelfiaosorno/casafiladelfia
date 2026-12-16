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

  // Perfil y membresía del usuario (queries separadas para evitar conflicto de RLS entre membresias↔iglesias)
  const [{ data: membresia }, { data: profile }] = await Promise.all([
    supabase
      .from('membresias')
      .select('iglesia_id, role')
      .eq('profile_id', user.id)
      .eq('activo', true)
      .single(),
    supabase
      .from('profiles')
      .select('nombre, apellido')
      .eq('id', user.id)
      .single(),
  ])

  // Si el usuario no tiene membresía aún (cuenta recién creada), mostrar pantalla de espera
  if (!membresia) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="text-5xl">⏳</div>
          <h1 className="text-xl font-bold text-gray-900">Cuenta en proceso</h1>
          <p className="text-gray-600 text-sm">
            Tu cuenta fue creada pero aún no está vinculada a una iglesia.
            Contacta al administrador para completar el proceso.
          </p>
          <form action={logoutAction}>
            <button
              type="submit"
              className="mt-2 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Nombre de la iglesia por separado
  const { data: iglesia } = await supabase
    .from('iglesias')
    .select('nombre')
    .eq('id', membresia.iglesia_id)
    .single()

  // Próximo culto (hoy o futuro)
  const hoy = new Date().toISOString().split('T')[0]
  const { data: culto } = await supabase
    .from('cultos')
    .select('id, fecha, tipo, nombre')
    .eq('iglesia_id', membresia.iglesia_id)
    .gte('fecha', hoy)
    .order('fecha', { ascending: true })
    .limit(1)
    .single()

  // ¿Ya marcó asistencia?
  let yaAsistio = false
  if (culto) {
    const { data } = await supabase
      .from('asistencias')
      .select('id')
      .eq('culto_id', culto.id)
      .eq('profile_id', user.id)
      .single()
    yaAsistio = !!data
  }

  // Conteo de asistentes al culto
  let totalAsistentes = 0
  if (culto) {
    const { count } = await supabase
      .from('asistencias')
      .select('*', { count: 'exact', head: true })
      .eq('culto_id', culto.id)
    totalAsistentes = count ?? 0
  }

  const nombreCompleto = profile
    ? `${profile.nombre} ${profile.apellido}`.trim()
    : user.email

  const fechaCulto = culto
    ? new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : null

  const iglesiaNombre = iglesia?.nombre ?? 'Casa Filadelfia'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Casa Filadelfia</h1>
            <p className="text-xs text-gray-500">{iglesiaNombre}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">{nombreCompleto}</p>
            <p className="text-xs text-gray-400 capitalize">{membresia?.role ?? 'asistente'}</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {culto ? (
          <>
            {/* Tarjeta del culto */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                  {culto.tipo === 'domingo' ? 'Culto Dominical' :
                   culto.tipo === 'jueves' ? 'Culto de Jueves' : 'Culto Especial'}
                </p>
                <h2 className="text-xl font-bold text-gray-900 mt-1">
                  {culto.nombre ?? 'Culto'}
                </h2>
                <p className="text-sm text-gray-500 mt-1 capitalize">{fechaCulto}</p>
              </div>

              {/* Contador */}
              <div className="flex items-center gap-2 py-3 border-t border-gray-100">
                <span className="text-3xl font-bold text-blue-600">{totalAsistentes}</span>
                <span className="text-sm text-gray-500">
                  {totalAsistentes === 1 ? 'persona presente' : 'personas presentes'}
                </span>
              </div>

              {/* Botón asistencia */}
              {yaAsistio ? (
                <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-lg px-4 py-3">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-medium">Asistencia marcada</span>
                </div>
              ) : (
                <form action={marcarAsistencia.bind(null, culto.id)}>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                  >
                    Estoy aquí ✓
                  </button>
                </form>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-400">
            <p className="text-lg">No hay culto programado</p>
            <p className="text-sm mt-1">El próximo culto aparecerá aquí automáticamente.</p>
          </div>
        )}

        {/* Accesos rápidos para admin/pastor */}
        {(membresia?.role === 'pastor' || membresia?.role === 'pastora' || membresia?.role === 'lider_coord') && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Administración</p>
            <div className="grid grid-cols-2 gap-2">
              <a href="/admin" className="text-center py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm text-gray-700 transition-colors">
                Panel admin
              </a>
              <a href="/admin/cultos/nuevo" className="text-center py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm text-gray-700 transition-colors">
                Nuevo culto
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
