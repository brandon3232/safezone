import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { connectDB } from '../../lib/db'
import Report from '../../models/Report'
import { Navbar } from '../../components/Navbar'
import { ReportCard } from '../../components/ReportCard'
import { calculateSafetyScore } from '../../lib/safety-score'

export default async function MisReportesPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  await connectDB()

  const reports = await Report.find({ authorId: userId })
    .sort({ createdAt: -1 })
    .lean()

  const verified = reports.filter((r) => r.riskLevel === 'Seguro').length
  const inProcess = reports.filter((r) => r.riskLevel === 'Precaución').length

  const stats = [
    { label: 'Total Reportes', value: reports.length, color: '#8ed5ff' },
    { label: 'Verificados', value: verified, color: '#4de082' },
    { label: 'En Proceso', value: inProcess, color: '#ffbcba' },
  ]

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="glow-blue absolute -top-40 -right-40 w-[600px] h-[600px]" />

      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-10 relative z-10">

        <div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontWeight: 800, fontSize: '3rem', color: '#dae2fd' }}>
            Mis Reportes Históricos
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', color: '#bdc8d1', marginTop: '0.5rem' }}>
            Tu historial de contribuciones a la seguridad de tu ciudad.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map(({ label, value, color }) => (
            <div key={label} className="glass p-6 text-center">
              <p
                style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '36px', color }}
              >
                {value}
              </p>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: '#94a3b8', marginTop: '4px' }}>
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Report list */}
        <section className="space-y-3">
          {reports.map((r) => (
            <ReportCard key={r._id.toString()} report={r as any} />
          ))}
          {reports.length === 0 && (
            <div className="glass py-12 text-center">
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: '#64748b' }}>
                Aún no has creado ningún reporte.
              </p>
            </div>
          )}
        </section>

      </main>
    </div>
  )
}
