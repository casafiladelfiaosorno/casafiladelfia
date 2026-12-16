import { LoginCarousel } from '../login/LoginCarousel'
import { RegistroForm } from './RegistroForm'

export default function RegistroPage() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* Panel izquierdo — carrusel (solo desktop) */}
      <div className="hidden md:block md:w-[58%] relative">
        <LoginCarousel />
      </div>

      {/* Panel derecho — formulario */}
      <div
        className="flex-1 flex flex-col justify-center bg-white overflow-y-auto"
        style={{ padding: '48px 52px' }}
      >
        {/* Logo — solo mobile */}
        <div className="flex justify-center mb-8 md:hidden">
          <LogoMark size={52} />
        </div>

        <div className="max-w-[380px] w-full mx-auto">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-gray-400 mb-5">
            Sistema de gestión
          </p>
          <h1 className="text-[28px] font-semibold text-gray-900 tracking-tight leading-none mb-2">
            Crear cuenta
          </h1>
          <p className="text-[13px] text-gray-400 leading-relaxed mb-8">
            Completa el formulario. Un administrador revisará tu solicitud.
          </p>

          <RegistroForm />

          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-[12px] text-gray-400">
              ¿Ya tienes acceso?{' '}
              <a href="/login" className="text-[#7c3aed] hover:underline">
                Iniciar sesión
              </a>
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] text-gray-300 mt-8 max-w-[380px] mx-auto">
          casafiladelfia.cl · v1.0
        </p>
      </div>
    </div>
  )
}

function LogoMark({ size = 52 }: { size?: number }) {
  const r = size / 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label="Casa Filadelfia">
      <circle cx={r} cy={r} r={r} fill="#111" />
      <text
        x={r} y={r + r * 0.33}
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize={r * 0.86}
        fontStyle="italic"
        fill="white"
      >
        f
      </text>
    </svg>
  )
}
