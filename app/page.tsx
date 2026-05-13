import { Navbar } from '../components/Navbar'
import { ZoneRanking } from '../components/ZoneRanking'
import { RecentReportsSearch } from '../components/RecentReportsSearch'
import { connectDB } from '../lib/db'
import Report, { type IReport } from '../models/Report'
import { calculateSafetyScore } from '../lib/safety-score'
import { MapPin, CheckCircle2, Map as MapIcon } from 'lucide-react'
import Link from 'next/link'
import type { Types } from 'mongoose'
import type { RiskLevel } from '../models/Report'

type Props = { searchParams: Promise<{ zone?: string }> }

export default async function HomePage({ searchParams }: Props) {
  const { zone: rawZone } = await searchParams
  const zone = typeof rawZone === 'string' ? rawZone.trim().slice(0, 100) : ''

  let recent: (IReport & { _id: string })[] = []
  let topZones: { zone: string; score: number; reportCount: number }[] = []

  try {
    await connectDB()
    const docs = await Report.find(
      zone ? { zone: { $regex: zone, $options: 'i' } } : {}
    )
      .sort({ createdAt: -1, _id: -1 })
      .limit(4)
      .lean()

    recent = docs.map((doc) => ({
      ...doc,
      _id: (doc._id as Types.ObjectId).toString(),
    })) as unknown as (IReport & { _id: string })[]

    const zoneAgg = await Report.aggregate([
      {
        $group: {
          _id: '$zone',
          reportCount: { $sum: 1 },
          riskLevels: { $push: '$riskLevel' },
        },
      },
      { $sort: { reportCount: -1, _id: -1 } },
      { $limit: 3 },
    ])

    topZones = zoneAgg.map((z) => ({
      zone: z._id as string,
      score: calculateSafetyScore(
        (z.riskLevels as RiskLevel[]).map((r) => ({ riskLevel: r }))
      ),
      reportCount: z.reportCount as number,
    }))
  } catch (error) {
    console.error('Error fetching reports:', error)
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden text-slate-200">
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-6 py-12 relative z-10 space-y-16">
        {/* Hero Section */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-accent-light text-xs font-bold tracking-widest uppercase font-brand">
              <MapPin className="w-4 h-4" />
              Ciudad Actual: Puebla
            </div>
            <h1 className="font-brand font-extrabold text-5xl md:text-[60px] leading-tight text-text-primary tracking-tight">
              Tu ciudad, <span className="text-accent">protegida.</span>
            </h1>
          </div>
        </section>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column (Span 8) */}
          <div className="lg:col-span-8 space-y-12">
            <RecentReportsSearch reports={recent} zone={zone} />
            <ZoneRanking zones={topZones} />
          </div>

          {/* Right Column (Span 4) */}
          <aside className="lg:col-span-4 space-y-6">

            {/* Protocolo de Contribucion Card */}
            <div className="bg-card-active border border-white/10 rounded-2xl p-8 shadow-2xl flex flex-col gap-6">
              <div className="space-y-2">
                <h3 className="font-brand font-bold text-xl text-text-primary">
                  Protocolo de Contribución
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tu reporte ayuda a miles de ciudadanos a transitar seguros. Asegúrate de proporcionar información verídica y reciente.
                </p>
              </div>

              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  <span>Selecciona una ubicación precisa.</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  <span>Describe el incidente brevemente.</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  <span>Adjunta evidencia si es posible.</span>
                </li>
              </ul>

              <button className="w-full py-4 rounded-xl font-bold text-accent-contrast tracking-wide mt-2 shadow-lg hover:opacity-90 transition-opacity bg-linear-to-br from-accent-light to-accent">
                REPORTAR UNA ZONA
              </button>
            </div>

            {/* Map Preview */}
            <div className="bg-dark-card border border-white/5 rounded-2xl h-[256px] overflow-hidden relative flex items-center justify-center group">
              <div className="absolute inset-0 opacity-40 mix-blend-luminosity bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/20" />
              <Link href="/explorar" className="relative z-10 bg-input/90 hover:bg-input-hover/90 transition-colors backdrop-blur-md border border-white/10 rounded-full px-6 py-2.5 flex items-center gap-2 text-xs font-medium text-accent-light">
                <MapIcon className="w-4 h-4" />
                Ver Mapa Interactivo
              </Link>
            </div>

          </aside>

        </div>
      </main>

      <footer className="mt-16 border-t border-white/5 py-12 px-12 flex flex-col md:flex-row items-center justify-between gap-6 bg-footer-bg">
        <h2 className="font-brand font-bold text-xl text-text-title">SafeZone</h2>
        <div className="flex items-center gap-8 text-sm text-text-disabled">
          <Link href="/privacidad" className="hover:text-slate-200 transition-colors">Privacidad</Link>
          <Link href="/terminos" className="hover:text-slate-200 transition-colors">Términos</Link>
          <Link href="/soporte" className="hover:text-slate-200 transition-colors">Soporte</Link>
        </div>
        <p className="text-sm text-text-muted">© 2026 SafeZone. The Digital Guardian.</p>
      </footer>
    </div>
  )
}
