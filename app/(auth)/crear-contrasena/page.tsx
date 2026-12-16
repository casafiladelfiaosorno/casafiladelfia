import { CrearContrasenaForm } from './CrearContrasenaForm'

export default function CrearContrasenaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#7c3aed]/8 via-white to-[#a78bfa]/5 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-[#7c3aed]/60 uppercase mb-2">
            Sistema de Gestión
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Crear contraseña</h1>
          <p className="text-sm text-gray-500 mt-1">
            Elige una contraseña segura para tu cuenta.
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6">
          <CrearContrasenaForm />
        </div>
      </div>
    </div>
  )
}
