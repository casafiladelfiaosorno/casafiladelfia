import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { networkInterfaces } from 'os'
import { connection } from 'next/server'
import { QrDisplay } from './QrDisplay'

function getCheckInUrl(): string {
  // En producción usar la variable de entorno
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return `${process.env.NEXT_PUBLIC_APP_URL}/asistencia`
  }
  // En desarrollo: detectar IP local de la red (para que el celular pueda acceder)
  const nets = networkInterfaces()
  for (const ifaces of Object.values(nets)) {
    for (const iface of ifaces ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return `http://${iface.address}:3000/asistencia`
      }
    }
  }
  return 'http://localhost:3000/asistencia'
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function QRCultoPage({ params }: Props) {
  await connection()
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verificar rol admin
  const { data: membresia } = await supabase
    .from('membresias')
    .select('role, iglesia_id')
    .eq('profile_id', user.id)
    .eq('activo', true)
    .single()

  const rolesAdmin = ['pastor', 'pastora', 'lider_coord', 'lider_recep']
  if (!membresia || !rolesAdmin.includes(membresia.role)) redirect('/asistencia')

  // Cargar culto
  const { data: culto } = await supabase
    .from('cultos')
    .select('id, fecha, tipo, nombre, iglesia_id')
    .eq('id', id)
    .eq('iglesia_id', membresia.iglesia_id)
    .single()

  if (!culto) notFound()

  const checkInUrl = getCheckInUrl()

  const fecha = new Date(culto.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4 print:hidden">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <a href="/admin" className="text-blue-600 text-sm">← Admin</a>
          <h1 className="text-lg font-bold text-gray-900">QR del culto</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center space-y-6">

          {/* Encabezado del culto */}
          <div>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-1">
              {culto.tipo === 'domingo' ? 'Culto Dominical' :
               culto.tipo === 'jueves' ? 'Culto de Jueves' : 'Culto Especial'}
            </p>
            <h2 className="text-2xl font-bold text-gray-900">{culto.nombre}</h2>
            <p className="text-sm text-gray-500 mt-1 capitalize">{fecha}</p>
          </div>

          {/* QR — URL detectada en el servidor para funcionar desde celulares */}
          <QrDisplay url={checkInUrl} />

          <p className="text-sm text-gray-500 mt-2">
            Escanea para marcar tu asistencia
          </p>

          {/* Botón imprimir */}
          <div className="pt-2 print:hidden">
            <button
              className="w-full border border-gray-300 text-gray-700 py-2.5 px-4 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              type="button"
              id="print-btn"
            >
              Imprimir / Compartir
            </button>
          </div>
        </div>
      </main>

      <script
        dangerouslySetInnerHTML={{
          __html: `document.getElementById('print-btn').onclick = () => window.print()`,
        }}
      />

      <style>{`
        @media print {
          header, #print-btn { display: none !important; }
          body { background: white; }
          main { padding: 0; }
        }
      `}</style>
    </div>
  )
}
