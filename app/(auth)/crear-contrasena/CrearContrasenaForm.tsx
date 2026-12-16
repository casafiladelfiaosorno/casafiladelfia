'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function inputClass(hasError: boolean) {
  return `w-full h-11 rounded-lg border ${hasError ? 'border-red-400 bg-red-50/40' : 'border-gray-200 bg-gray-50/60'} px-3 text-[13px] text-gray-900 outline-none transition-all duration-200 focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/8 placeholder:text-gray-300`
}

export function CrearContrasenaForm() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  function validate() {
    const e: { password?: string; confirm?: string } = {}
    if (password.length < 8) e.password = 'Mínimo 8 caracteres'
    if (password !== confirm) e.confirm = 'Las contraseñas no coinciden'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length > 0) return

    setSubmitting(true)
    setServerError('')

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password })

      if (error) {
        setServerError('No se pudo guardar la contraseña. Intenta de nuevo.')
        return
      }

      router.replace('/asistencia')
    } catch {
      setServerError('Error de conexión. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>

      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-600">Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className={inputClass(!!errors.password)}
          placeholder="Mínimo 8 caracteres"
          autoComplete="new-password"
        />
        {errors.password && (
          <p className="text-[11px] text-red-500">{errors.password}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-600">Confirmar contraseña</label>
        <input
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          className={inputClass(!!errors.confirm)}
          placeholder="Repite tu contraseña"
          autoComplete="new-password"
        />
        {errors.confirm && (
          <p className="text-[11px] text-red-500">{errors.confirm}</p>
        )}
      </div>

      {serverError && (
        <p className="text-[12px] text-red-500 text-center">{serverError}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full h-11 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors mt-2"
      >
        {submitting ? 'Guardando...' : 'Crear contraseña'}
      </button>
    </form>
  )
}
