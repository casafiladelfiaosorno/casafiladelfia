import { redirect } from 'next/navigation'

// Root redirects to attendance (proxy.ts handles auth guard)
export default function RootPage() {
  redirect('/asistencia')
}
