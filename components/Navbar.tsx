'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs'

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
    <header className="sticky top-0 z-50 h-20 px-8 flex items-center justify-between bg-background/80 backdrop-blur-xl border-b border-border-subtle">
      <Link href="/" className="text-2xl tracking-tight font-brand font-extrabold text-accent">
        SafeZone
      </Link>

      <nav className="flex items-center gap-1">
        {navLinks.map(({ href, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded-lg transition-colors font-brand font-semibold text-base border ${
                active ? 'text-accent border-accent' : 'text-text-muted border-transparent hover:text-text-primary'
              }`}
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
              className={`px-3 py-1.5 rounded-lg transition-colors font-brand font-semibold text-base border ${
                active ? 'text-accent border-accent' : 'text-text-muted border-transparent hover:text-text-primary'
              }`}
            >
              {label}
            </Link>
          )
        })}

        <Link
          href="/contacto"
          className={`px-3 py-1.5 rounded-lg transition-colors font-brand font-semibold text-base border ${
            pathname === '/contacto' ? 'text-accent border-accent' : 'text-text-muted border-transparent hover:text-text-primary'
          }`}
        >
          Contacto
        </Link>

        {isSignedIn ? (
          <div className="ml-2">
            <UserButton />
          </div>
        ) : (
          <>
            <SignInButton mode="modal">
              <button className="px-3 py-1.5 transition-colors font-brand font-semibold text-sm text-text-muted hover:text-text-primary">
                Iniciar Sesión
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button className="ml-2 px-4 h-10 rounded-full transition-opacity hover:opacity-90 bg-accent text-accent-contrast font-brand font-bold text-sm">
                Registrarse
              </button>
            </SignInButton>
          </>
        )}
      </nav>
    </header>
  )
}
