import { loginAction } from './actions'

interface Props {
  searchParams: Promise<{ error?: string; sent?: string; email?: string }>
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams

  if (params.sent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full text-center space-y-4">
          <div className="text-5xl">📬</div>
          <h1 className="text-2xl font-bold text-gray-900">Revisa tu correo</h1>
          <p className="text-gray-600">
            Enviamos un enlace de acceso a <strong>{params.email}</strong>.
            Toca el enlace desde este celular para ingresar.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Casa Filadelfia</h1>
          <p className="mt-2 text-gray-600">Ingresa con tu correo electrónico</p>
        </div>

        <form action={loginAction} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 bg-white shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="tu@correo.com"
            />
          </div>

          {params.error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {params.error}
            </p>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
          >
            Enviar enlace de acceso
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          ¿Primera vez?{' '}
          <a href="/registro" className="font-medium text-blue-600 hover:text-blue-500">
            Regístrate aquí
          </a>
        </p>
      </div>
    </div>
  )
}
