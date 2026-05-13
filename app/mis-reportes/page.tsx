import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { connectDB } from '../../lib/db'
import Report, { type IReport } from '../../models/Report'
import { Navbar } from '../../components/Navbar'
import { SafetyBadge } from '../../components/SafetyBadge'
import { MapPin, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function MisReportesPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  await connectDB()

  const reportsDocs = await Report.find({ authorId: userId })
    .sort({ createdAt: -1 })
    .lean()

  const reports = reportsDocs.map((doc) => ({
    ...doc,
    _id: doc._id.toString(),
  })) as unknown as (IReport & { _id: string })[]

  const verified = reports.filter((r) => r.status === 'verified').length
  const inProcess = reports.filter((r) => r.status === 'pending').length

  const stats = [
    { label: 'Total Reportes', value: reports.length, colorClass: 'text-[#8ed5ff]' },
    { label: 'Verificados', value: verified, colorClass: 'text-[#4de082]' },
    { label: 'En Proceso', value: inProcess, colorClass: 'text-[#ffbcba]' },
  ]

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0b1326] text-[#dae2fd]">
      <div className="glow-blue absolute -top-40 -right-40 w-[600px] h-[600px]" />

      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-10 relative z-10">

        <div>
          <h1 className="font-brand font-extrabold text-5xl text-[#dae2fd]">
            Mis Reportes Históricos
          </h1>
          <p className="font-sans text-lg text-[#bdc8d1] mt-2">
            Gestiona y visualiza el historial de incidencias reportadas en tu comunidad.
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map(({ label, value, colorClass }) => (
            <div key={label} className="glass p-6 text-center rounded-2xl">
              <p className={`font-brand font-bold text-4xl ${colorClass}`}>
                {String(value).padStart(2, '0')}
              </p>
              <p className="font-sans text-xs text-[#94a3b8] mt-1 uppercase tracking-widest">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Report list */}
        <section className="space-y-3">
          {reports.length === 0 ? (
            <div className="glass py-12 text-center rounded-2xl">
              <p className="font-sans text-sm text-[#64748b]">
                Aún no has creado ningún reporte.{' '}
                <Link href="/reportar" className="text-[#38bdf8] hover:underline">
                  Crea el primero
                </Link>
              </p>
            </div>
          ) : (
            reports.map((r) => <MisReportesCard key={r._id} report={r} />)
          )}
        </section>

      </main>
    </div>
  )
}

function MisReportesCard({ report }: { report: IReport & { _id: string } }) {
  const date = new Date(report.createdAt)
  const dateStr = date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
  const timeStr = date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })

  const isVerified = report.status === 'verified'

  return (
    <article className="glass rounded-2xl px-5 py-4 flex items-center gap-4">
      <div className="shrink-0 w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
        <MapPin className="w-4 h-4 text-[#8ed5ff]" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-brand font-bold text-[#dae2fd] truncate">{report.zone ?? report.title}</p>
        <div className="flex items-center gap-3 mt-0.5 text-xs text-[#64748b] font-sans">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {dateStr} · {timeStr}
          </span>
        </div>
      </div>

      <SafetyBadge level={report.riskLevel} />

      <span
        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-sans ${
          isVerified
            ? 'bg-[#4de082]/20 text-[#4de082]'
            : 'bg-[#ffbcba]/20 text-[#ffbcba]'
        }`}
      >
        {isVerified ? 'VERIFICADO' : 'EN REVISIÓN'}
      </span>
    </article>
  )
}
