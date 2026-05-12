import { Navbar } from '../components/Navbar'
import { ReportCard } from '../components/ReportCard'
import { ZoneRanking } from '../components/ZoneRanking'
import { connectDB } from '../lib/db'
import Report from '../models/Report'

export default async function HomePage() {
  await connectDB()

  const recent = await Report.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .lean()

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="glow-blue absolute -top-40 -right-40 w-[600px] h-[600px]" />
      <div className="glow-green absolute bottom-40 left-20 w-96 h-96" />

      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-16 relative z-10">

        {/* Hero */}
        <section className="text-center space-y-6">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass"
            style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '12px', color: '#8ed5ff' }}
          >
            📍 Ciudad Actual: Puebla
          </div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontWeight: 800, fontSize: 'clamp(2.5rem, 5vw, 3.75rem)', color: '#dae2fd', lineHeight: 1.1 }}>
            Tu ciudad,{' '}
            <span style={{ color: '#38bdf8' }}>protegida.</span>
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', color: '#bdc8d1', maxWidth: '40rem', margin: '0 auto' }}>
            Consulta y reporta zonas de riesgo en tiempo real. Ayuda a tu comunidad a mantenerse segura.
          </p>

          <div className="glass-hover flex items-center gap-3 px-4 py-3 rounded-2xl max-w-lg mx-auto">
            <span className="text-[#94a3b8]">🔍</span>
            <input
              type="text"
              placeholder="Buscar colonias o zonas..."
              className="flex-1 bg-transparent focus:outline-none"
              style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', color: '#dae2fd' }}
            />
          </div>
        </section>

        {/* Feed */}
        <section>
          <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '24px', color: '#dae2fd', marginBottom: '1rem' }}>
            Reportes Recientes
          </h2>
          <div className="space-y-3">
            {recent.map((r) => (
              <ReportCard key={r._id.toString()} report={r as any} />
            ))}
            {recent.length === 0 && (
              <div className="glass py-12 text-center">
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: '#64748b' }}>
                  Sin reportes aún. ¡Sé el primero en contribuir!
                </p>
              </div>
            )}
          </div>
        </section>

        <ZoneRanking zones={[]} />

      </main>

      <footer
        className="mt-16 py-8 px-6 text-center"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: '#0b1326' }}
      >
        <p style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '20px', color: '#e2e8f0', marginBottom: '0.5rem' }}>
          SafeZone
        </p>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: '#94a3b8' }}>
          © 2026 SafeZone. The Digital Guardian.
        </p>
      </footer>
    </div>
  )
}
