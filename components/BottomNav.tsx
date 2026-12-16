'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

const iconHome = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)

const iconCalendar = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
)

const iconShield = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
)

const iconUser = (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)

const baseItems: NavItem[] = [
  { href: '/asistencia', label: 'Inicio',  icon: iconHome },
  { href: '/cultos',     label: 'Cultos',  icon: iconCalendar },
]

const adminItem: NavItem = { href: '/admin', label: 'Admin', icon: iconShield }

const profileItem: NavItem = { href: '/perfil', label: 'Perfil', icon: iconUser }

interface Props {
  isAdmin: boolean
}

export default function BottomNav({ isAdmin }: Props) {
  const pathname = usePathname()

  const items: NavItem[] = isAdmin
    ? [...baseItems, adminItem, profileItem]
    : [...baseItems, profileItem]

  const isActive = (href: string) => {
    if (href === '/asistencia') return pathname === '/asistencia' || pathname === '/'
    return pathname.startsWith(href)
  }

  return (
    <nav
      aria-label="Navegación principal"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: '#FFFFFF',
        borderTop: '1px solid rgba(124,58,237,0.12)',
        display: 'flex',
        padding: '6px 8px',
        paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
        gap: '4px',
        zIndex: 50,
      }}
    >
      {items.map((item) => {
        const active = isActive(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              padding: '6px 4px',
              borderRadius: '10px',
              textDecoration: 'none',
              transition: 'background 0.15s',
              background: active ? '#7C3AED' : 'transparent',
              color: active ? '#FFFFFF' : '#9F67FF',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            {item.icon}
            <span style={{
              fontSize: '10px',
              fontWeight: active ? 600 : 400,
              lineHeight: 1,
            }}>
              {item.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
