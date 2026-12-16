import { createClient } from '@/lib/supabase/server'
import { connection } from 'next/server'
import Link from 'next/link'
import { logoutAction } from './(auth)/logout/actions'

export default async function LandingPage() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let nombre: string | null = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('nombre, apellido')
      .eq('id', user.id)
      .single()
    if (profile) nombre = `${profile.nombre} ${profile.apellido}`.trim()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7c3aed]/10 via-white to-[#7c3aed]/5 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-8">
        {/* Logo / nombre iglesia */}
        <div className="space-y-1">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#7c3aed] mb-4 shadow-lg">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L3 7v10l9 5 9-5V7L12 2z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M12 2v20M3 7l9 5 9-5" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Casa Filadelfia</h1>
          <p className="text-sm text-gray-500">Osorno · Chile</p>
        </div>

        {/* Estado de sesión */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          {user ? (
            <>
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-widest uppercase text-gray-400">Conectado como</p>
                <p className="text-lg font-semibold text-gray-900">{nombre ?? user.email}</p>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/asistencia"
                  className="w-full h-11 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#6d28d9] transition-colors"
                >
                  Ir al sistema
                </Link>

                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Cerrar sesión
                  </button>
                </form>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-500">Accede al sistema de gestión de la iglesia.</p>
              <Link
                href="/login"
                className="mt-4 w-full h-11 rounded-xl bg-[#7c3aed] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#6d28d9] transition-colors"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Ingresar
              </Link>
            </>
          )}
        </div>

        <p className="text-xs text-gray-400">casafiladelfia.cl · v1.0</p>
      </div>
    </div>
  )
}
