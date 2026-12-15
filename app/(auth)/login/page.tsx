import { loginAction } from './actions'
import { LoginCarousel } from './LoginCarousel'

interface Props {
  searchParams: Promise<{ error?: string; sent?: string; email?: string }>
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
          {params.sent ? (
            <SuccessState email={params.email ?? ''} />
          ) : (
            <FormState error={params.error} />
          )}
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
        Ingresa tu correo para recibir un enlace de acceso seguro.
      </p>

      <form action={loginAction}>
        <label
          htmlFor="email"
          className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-2"
        >
          Correo electrónico
        </label>
        <div className="relative mb-5">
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

        {error && (
          <p className="mb-5 text-[12px] text-red-500 animate-fade-up">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full h-12 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] active:scale-[0.98] text-white text-[13px] font-medium tracking-wide transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.35)]"
        >
          Enviar enlace de acceso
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

function SuccessState({ email }: { email: string }) {
  return (
    <div className="flex flex-col gap-5 animate-scale-pop">
      <div className="w-12 h-12 rounded-full bg-[#7c3aed]/10 flex items-center justify-center">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <polyline
            points="4,11 9,16 18,7"
            stroke="#7c3aed"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeDasharray: 28, strokeDashoffset: 0, animation: 'check-draw 0.45s 0.1s ease both' }}
          />
        </svg>
      </div>

      <div>
        <h2 className="text-[20px] font-semibold text-gray-900 tracking-tight">Revisa tu correo</h2>
        <p className="mt-2 text-[13px] text-gray-400 leading-relaxed">
          Enviamos un enlace a <span className="text-gray-700 font-medium">{email}</span>.
          Válido por 10 minutos.
        </p>
      </div>

      <a href="/login" className="text-[12px] text-[#7c3aed] hover:underline self-start">
        ← Usar otro correo
      </a>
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
