import type { Metadata } from 'next'
import { Manrope, Inter } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-brand',
  weight: ['400', '500', '600', '700', '800'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '900'],
})

export const metadata: Metadata = {
  title: 'SafeZone',
  description: 'Reporta y consulta zonas de riesgo en tu ciudad',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="es" className={`${manrope.variable} ${inter.variable} h-full`}>
        <body className="min-h-full bg-background text-text-primary antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
