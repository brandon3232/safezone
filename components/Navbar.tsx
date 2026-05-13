'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignInButton, UserButton, useAuth } from '@clerk/nextjs'
import { Menu, X } from 'lucide-react'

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 h-20 px-4 md:px-8 flex items-center justify-between bg-background/80 backdrop-blur-xl border-b border-border-subtle">
      <Link href="/" onClick={closeMobileMenu} className="text-2xl tracking-tight font-brand font-extrabold text-accent relative z-50">
        SafeZone
      </Link>

      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-1">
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
          <div className="ml-2 flex items-center">
            <UserButton />
          </div>
        ) : (
          <div className="flex items-center">
            <SignInButton mode="modal">
              <button className="px-3 py-1.5 transition-colors font-brand font-semibold text-sm text-text-muted hover:text-text-primary cursor-pointer">
                Iniciar Sesión
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button className="ml-2 px-4 h-10 rounded-full transition-opacity hover:opacity-90 bg-accent text-accent-contrast font-brand font-bold text-sm cursor-pointer">
                Registrarse
              </button>
            </SignInButton>
          </div>
        )}
      </nav>

      {/* Mobile Hamburger Toggle & UserButton */}
      <div className="flex items-center gap-4 md:hidden relative z-50">
        {isSignedIn && (
          <div className="flex items-center justify-center">
            <UserButton />
          </div>
        )}
        <button
          onClick={toggleMobileMenu}
          className="text-text-primary p-2 focus:outline-none cursor-pointer"
          aria-label="Toggle Mobile Menu"
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 w-full h-dvh bg-background flex flex-col pt-24 px-6 md:hidden z-40">
          <nav className="flex flex-col gap-4 overflow-y-auto pb-8">
            {navLinks.map(({ href, label }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMobileMenu}
                  className={`text-2xl font-brand font-semibold py-2 border-b ${
                    active ? 'text-accent border-accent' : 'text-text-primary border-border-subtle'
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
                  onClick={closeMobileMenu}
                  className={`text-2xl font-brand font-semibold py-2 border-b ${
                    active ? 'text-accent border-accent' : 'text-text-primary border-border-subtle'
                  }`}
                >
                  {label}
                </Link>
              )
            })}

            <Link
              href="/contacto"
              onClick={closeMobileMenu}
              className={`text-2xl font-brand font-semibold py-2 border-b ${
                pathname === '/contacto' ? 'text-accent border-accent' : 'text-text-primary border-border-subtle'
              }`}
            >
              Contacto
            </Link>

            {!isSignedIn && (
              <div className="flex flex-col gap-4 mt-8">
                <div onClick={closeMobileMenu}>
                  <SignInButton mode="modal">
                    <button className="w-full py-3 rounded-xl border-2 border-accent text-accent font-brand font-bold text-lg cursor-pointer">
                      Iniciar Sesión
                    </button>
                  </SignInButton>
                </div>
                <div onClick={closeMobileMenu}>
                  <SignInButton mode="modal">
                    <button className="w-full py-3 rounded-xl bg-accent text-accent-contrast font-brand font-bold text-lg cursor-pointer">
                      Registrarse
                    </button>
                  </SignInButton>
                </div>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
