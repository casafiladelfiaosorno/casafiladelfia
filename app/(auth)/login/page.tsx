import { loginAction } from './actions'
import { LoginCarousel } from './LoginCarousel'

interface Props {
  searchParams: Promise<{ error?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams

  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* Panel izquierdo — carrusel (solo desktop) */}
      <div className="hidden md:block md:w-[58%] relative">
        <LoginCarousel />
      </div>

      {/* Panel derecho — formulario */}
      <div
        className="flex-1 flex flex-col justify-center bg-white"
        style={{ padding: '48px 52px' }}
      >
        {/* Logo — solo mobile */}
        <div className="flex justify-center mb-10 md:hidden">
          <LogoMark size={52} />
        </div>

        <div className="max-w-[340px] w-full mx-auto">
          <FormState error={params.error} />
        </div>

        <p className="text-center text-[11px] text-gray-300 mt-10 max-w-[340px] mx-auto">
          casafiladelfia.cl · v1.0
        </p>
      </div>
    </div>
  )
}

function FormState({ error }: { error?: string }) {
  return (
    <div className="animate-fade-up">
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-gray-400 mb-6">
        Sistema de gestión
      </p>

      <h1 className="text-[34px] font-semibold text-gray-900 tracking-tight leading-none mb-3">
        Bienvenido
      </h1>
      <p className="text-[13px] text-gray-400 leading-relaxed mb-9">
        Ingresa tus credenciales para acceder al sistema.
      </p>

      <form action={loginAction}>
        <label
          htmlFor="email"
          className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-2"
        >
          Correo electrónico
        </label>
        <div className="relative mb-4">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="tu@correo.cl"
            className="w-full h-12 rounded-lg border border-gray-200 bg-gray-50/60 px-4 text-[14px] text-gray-900 outline-none transition-all duration-200 focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/8 placeholder:text-gray-300"
          />
        </div>

        <label
          htmlFor="password"
          className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-2"
        >
          Contraseña
        </label>
        <div className="relative mb-5">
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full h-12 rounded-lg border border-gray-200 bg-gray-50/60 px-4 text-[14px] text-gray-900 outline-none transition-all duration-200 focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/8 placeholder:text-gray-300"
          />
        </div>

        {error && (
          <p className="mb-5 text-[12px] text-red-500 animate-fade-up">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] active:scale-[0.98] text-white text-[13px] font-medium tracking-wide transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.35)] flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Ingresar
        </button>
      </form>

      <div className="mt-8 pt-8 border-t border-gray-100 text-center">
        <p className="text-[12px] text-gray-400">
          ¿Primera vez?{' '}
          <a href="/registro" className="text-[#7c3aed] hover:underline">
            Crear cuenta
          </a>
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
        x={r}
        y={r + r * 0.33}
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
