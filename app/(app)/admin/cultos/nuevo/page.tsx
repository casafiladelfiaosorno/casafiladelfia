import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { crearCulto } from './actions'

export default async function NuevoCultoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Solo pastores y coordinadores pueden crear cultos
  const { data: membresia } = await supabase
    .from('membresias')
    .select('role')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) {
    redirect('/asistencia')
  }

  // Fecha por defecto: próximo domingo
  const hoy = new Date()
  const diasHastaDomingo = (7 - hoy.getDay()) % 7 || 7
  const proximoDomingo = new Date(hoy)
  proximoDomingo.setDate(hoy.getDate() + diasHastaDomingo)
  const fechaDefault = proximoDomingo.toISOString().split('T')[0]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <a href="/admin" className="text-blue-600 text-sm">← Admin</a>
          <h1 className="text-lg font-bold text-gray-900">Nuevo culto</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <form action={crearCulto} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de culto
            </label>
            <select
              name="tipo"
              defaultValue="domingo"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="domingo">Culto Dominical</option>
              <option value="jueves">Culto de Jueves</option>
              <option value="especial">Culto Especial</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha
            </label>
            <input
              type="date"
              name="fecha"
              defaultValue={fechaDefault}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              type="text"
              name="nombre"
              placeholder="Se completa automáticamente según el tipo"
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Crear culto
          </button>
        </form>
      </main>
    </div>
  )
}
