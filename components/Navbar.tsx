'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignInButton, SignOutButton, UserButton, useAuth } from '@clerk/nextjs'

const navLinks = [
  { href: '/', label: 'Inicio' },
  { href: '/explorar', label: 'Explorar' },
]

const protectedLinks = [
  { href: '/reportar', label: 'Reportar' },
  { href: '/mis-reportes', label: 'Mis Reportes' },
]

export function Navbar() {
  const pathname = usePathname()
  const { isSignedIn } = useAuth()

  return (
    <header
      className="sticky top-0 z-50 h-20 px-8 flex items-center justify-between"
      style={{
        background: 'rgba(11, 19, 38, 0.80)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <Link
        href="/"
        className="text-2xl tracking-tight"
        style={{ fontFamily: 'var(--font-brand)', fontWeight: 800, color: '#38bdf8' }}
      >
        SafeZone
      </Link>

      <nav className="flex items-center gap-1">
        {navLinks.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className="px-3 py-1.5 rounded-lg transition-colors"
              style={{
                fontFamily: 'var(--font-brand)',
                fontWeight: 600,
                fontSize: '16px',
                color: active ? '#38bdf8' : '#94a3b8',
                border: active ? '1px solid #38bdf8' : '1px solid transparent',
              }}
            >
              {label}
            </Link>
          )
        })}

        {isSignedIn && protectedLinks.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className="px-3 py-1.5 rounded-lg transition-colors"
              style={{
                fontFamily: 'var(--font-brand)',
                fontWeight: 600,
                fontSize: '16px',
                color: active ? '#38bdf8' : '#94a3b8',
                border: active ? '1px solid #38bdf8' : '1px solid transparent',
              }}
            >
              {label}
            </Link>
          )
        })}

        {isSignedIn ? (
          <div className="ml-2">
            <UserButton />
          </div>
        ) : (
          <>
            <SignInButton mode="modal">
              <button
                className="px-3 py-1.5 transition-colors hover:text-white"
                style={{ fontFamily: 'var(--font-brand)', fontWeight: 600, fontSize: '14px', color: '#94a3b8' }}
              >
                Iniciar Sesión
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button
                className="ml-2 px-4 h-10 rounded-full transition-opacity hover:opacity-90"
                style={{
                  background: '#38bdf8',
                  color: '#001e2c',
                  fontFamily: 'var(--font-brand)',
                  fontWeight: 700,
                  fontSize: '14px',
                }}
              >
                Registrarse
              </button>
            </SignInButton>
          </>
        )}
      </nav>
    </header>
  )
}
