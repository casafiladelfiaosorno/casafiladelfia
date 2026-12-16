'use client'

import { useState, useRef } from 'react'
import { registroAction } from './actions'

function capitalizarNombre(val: string) {
  return val.replace(/[^a-záéíóúüñA-ZÁÉÍÓÚÜÑ\s'-]/gi, '').replace(/\b\w/g, c => c.toUpperCase())
}

function formatRUT(raw: string) {
  const clean = raw.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9)
  if (clean.length === 0) return ''
  if (clean.length <= 1) return clean
  const dv = clean.slice(-1)
  const body = clean.slice(0, -1)
  const formatted = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${formatted}-${dv}`
}

function validarRUT(rut: string) {
  const clean = rut.replace(/[^0-9kK]/g, '').toUpperCase()
  if (clean.length < 2) return false
  const body = clean.slice(0, -1)
  const dv = clean.slice(-1)
  let sum = 0, mul = 2
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * mul
    mul = mul === 7 ? 2 : mul + 1
  }
  const rem = 11 - (sum % 11)
  const expected = rem === 11 ? '0' : rem === 10 ? 'K' : String(rem)
  return dv === expected
}

function formatTelefono(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  const parts = []
  if (digits.length > 0) parts.push(digits.slice(0, 2))
  if (digits.length > 2) parts.push(digits.slice(2, 4))
  if (digits.length > 4) parts.push(digits.slice(4, 6))
  if (digits.length > 6) parts.push(digits.slice(6, 8))
  return parts.join(' ')
}

type FieldErrors = { [k: string]: string }

export function RegistroForm() {
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  const [confirmEmail, setConfirmEmail] = useState('')
  const [rut, setRut] = useState('')
  const [telefono, setTelefono] = useState('')
  const [acepto, setAcepto] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')

  function validate() {
    const e: FieldErrors = {}
    if (nombre.trim().length < 2) e.nombre = 'Ingresa tu nombre'
    if (nombre.trim().length > 20) e.nombre = 'Máximo 20 caracteres'
    if (apellido.trim().length < 2) e.apellido = 'Ingresa tu apellido'
    if (apellido.trim().length > 20) e.apellido = 'Máximo 20 caracteres'
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) e.email = 'Ingresa tu correo'
    else if (!emailRe.test(email)) e.email = 'Correo inválido'
    if (email !== confirmEmail) e.confirmEmail = 'Los correos no coinciden'
    if (!validarRUT(rut)) e.rut = 'RUT inválido'
    const rawPhone = telefono.replace(/\s/g, '')
    if (rawPhone.length === 0) e.telefono = 'Ingresa tu teléfono'
    else if (rawPhone.length !== 8) e.telefono = 'Teléfono incompleto (+569 XX XX XX XX)'
    if (!acepto) e.acepto = 'Debes aceptar los términos'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSubmitting(true)
    setServerError('')
    const fd = new FormData()
    fd.append('nombre', nombre)
    fd.append('apellido', apellido)
    fd.append('email', email)
    fd.append('rut', rut)
    fd.append('telefono', telefono ? `+569 ${telefono}` : '')
    try {
      const result = await registroAction(fd)
      if (result?.error) setServerError(result.error)
      else setSent(true)
    } catch {
      setServerError('Error de conexión. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-5 animate-fade-up">
        <div className="w-12 h-12 rounded-full bg-[#7c3aed]/10 flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <polyline points="4,11 9,16 18,7" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h2 className="text-[20px] font-semibold text-gray-900 tracking-tight">Solicitud enviada</h2>
          <p className="mt-2 text-[13px] text-gray-400 leading-relaxed">
            Tu solicitud fue recibida. Un administrador la revisará y te contactará a{' '}
            <span className="text-gray-700 font-medium">{email}</span>.
          </p>
        </div>
        <a href="/login" className="text-[12px] text-[#7c3aed] hover:underline self-start">← Volver al inicio</a>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {/* Nombre + Apellido */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nombre" error={errors.nombre}>
          <input
            type="text" value={nombre} required autoComplete="given-name" maxLength={20}
            onChange={e => setNombre(capitalizarNombre(e.target.value))}
            onBlur={() => {
              const t = nombre.trim()
              setErrors(prev => ({ ...prev, nombre: t.length < 2 ? 'Ingresa tu nombre' : t.length > 20 ? 'Máximo 20 caracteres' : '' }))
            }}
            placeholder="Ej: Juan"
            className={inputClass(!!errors.nombre)}
          />
        </Field>
        <Field label="Apellido" error={errors.apellido}>
          <input
            type="text" value={apellido} required autoComplete="family-name" maxLength={20}
            onChange={e => setApellido(capitalizarNombre(e.target.value))}
            onBlur={() => {
              const t = apellido.trim()
              setErrors(prev => ({ ...prev, apellido: t.length < 2 ? 'Ingresa tu apellido' : t.length > 20 ? 'Máximo 20 caracteres' : '' }))
            }}
            placeholder="Ej: Pérez"
            className={inputClass(!!errors.apellido)}
          />
        </Field>
      </div>

      {/* Correo + Confirmar */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Correo electrónico" error={errors.email}>
          <input
            type="email" value={email} required autoComplete="email"
            onChange={e => setEmail(e.target.value.trim())}
            onBlur={() => {
              const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
              setErrors(prev => ({ ...prev, email: !email ? 'Ingresa tu correo' : ok ? '' : 'Correo inválido' }))
            }}
            placeholder="tu@correo.cl"
            className={inputClass(!!errors.email)}
          />
        </Field>
        <Field label="Confirmar correo" error={errors.confirmEmail}>
          <input
            type="email" value={confirmEmail} required
            onChange={e => setConfirmEmail(e.target.value.trim())}
            onBlur={() => setErrors(prev => ({ ...prev, confirmEmail: email !== confirmEmail ? 'Los correos no coinciden' : '' }))}
            placeholder="tu@correo.cl"
            className={inputClass(!!errors.confirmEmail)}
          />
        </Field>
      </div>

      {/* RUT + Teléfono */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="RUT" error={errors.rut}>
          <input
            type="text" value={rut} required autoComplete="off" inputMode="numeric"
            onChange={e => {
              const formatted = formatRUT(e.target.value)
              setRut(formatted)
              if (errors.rut && validarRUT(formatted)) setErrors(prev => ({ ...prev, rut: '' }))
            }}
            onBlur={() => setErrors(prev => ({ ...prev, rut: validarRUT(rut) ? '' : 'RUT inválido' }))}
            placeholder="12.345.678-9"
            className={inputClass(!!errors.rut)}
          />
        </Field>
        <Field label="Teléfono" error={errors.telefono}>
          <div className="flex">
            <span className="flex items-center px-2 h-11 rounded-l-lg border border-r-0 border-gray-200 bg-gray-50 text-[12px] text-gray-500 select-none">+569</span>
            <input
              type="tel" value={telefono} required autoComplete="tel" inputMode="numeric"
              onChange={e => setTelefono(formatTelefono(e.target.value))}
              onBlur={() => {
                const raw = telefono.replace(/\s/g, '')
                setErrors(prev => ({ ...prev, telefono: raw.length === 0 ? 'Ingresa tu teléfono' : raw.length !== 8 ? 'Teléfono incompleto' : '' }))
              }}
              placeholder="XX XX XX XX"
              className="flex-1 h-11 rounded-r-lg border border-gray-200 bg-gray-50/60 px-2 text-[13px] text-gray-900 outline-none transition-all focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/8 placeholder:text-gray-300"
            />
          </div>
        </Field>
      </div>

      {/* Términos */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer group">
          <div className="relative mt-0.5 shrink-0">
            <input
              type="checkbox" checked={acepto}
              onChange={e => { setAcepto(e.target.checked); if (e.target.checked) setErrors(prev => ({ ...prev, acepto: '' })) }}
              className="sr-only peer"
            />
            <div className="w-4 h-4 rounded border border-gray-300 bg-white peer-checked:bg-[#7c3aed] peer-checked:border-[#7c3aed] transition-all flex items-center justify-center">
              {acepto && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><polyline points="1,4 4,7 9,1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
            </div>
          </div>
          <span className="text-[11px] text-gray-500 leading-relaxed">
            Acepto que mis datos sean usados para gestionar mi membresía en Iglesia Casa Filadelfia, conforme a la Ley 19.628 de protección de datos personales.
          </span>
        </label>
        {errors.acepto && <p className="mt-1 text-[11px] text-red-500 ml-7">{errors.acepto}</p>}
      </div>

      {serverError && (
        <p className="text-[12px] text-red-500 animate-fade-up">{serverError}</p>
      )}

      <button
        type="submit" disabled={submitting}
        className="w-full h-11 rounded-lg bg-[#7c3aed] hover:bg-[#6d28d9] active:scale-[0.98] text-white text-[13px] font-medium tracking-wide transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.12)] hover:shadow-[0_4px_16px_rgba(124,58,237,0.35)] disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? 'Enviando…' : 'Solicitar acceso'}
      </button>
    </form>
  )
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-400 mb-1.5">
        {label}
        {hint && <span className="ml-2 text-[9px] font-normal normal-case tracking-normal text-gray-300">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  )
}

function inputClass(hasError: boolean) {
  return `w-full h-11 rounded-lg border ${hasError ? 'border-red-400 bg-red-50/40' : 'border-gray-200 bg-gray-50/60'} px-3 text-[13px] text-gray-900 outline-none transition-all duration-200 focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/8 placeholder:text-gray-300`
}
