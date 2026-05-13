import { Navbar } from '../../components/Navbar'
import { connectDB } from '../../lib/db'
import Report from '../../models/Report'
import { calculateSafetyScore } from '../../lib/safety-score'
import { isRiskLevel } from '../../lib/utils'
import { SafetyBadge } from '../../components/SafetyBadge'
import { InteractiveMapLauncher } from '../../components/InteractiveMapLauncher'
import { ZoneFilterControls } from '../../components/ZoneFilterControls'
import type { FilterValue } from '../../components/ZoneFilterControls'
import { ShieldCheck, TrendingUp, Clock } from 'lucide-react'
import Link from 'next/link'
import type { RiskLevel } from '../../models/Report'

type ZoneAgg = {
  name: string
  score: number
  scoreDisplay: number
  lastRiskLevel: RiskLevel
  lastDescription: string
  lastCreatedAt: Date
  reportCount: number
}

async function getZoneData(
  filter: FilterValue,
  q: string
): Promise<{ zones: ZoneAgg[] }> {
  await connectDB()

  const matchStage: Record<string, unknown> = {}
  if (filter !== 'Todos') matchStage.riskLevel = filter
  if (q) matchStage.zone = { $regex: q, $options: 'i' }

  const agg = await Report.aggregate([
    ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
    {
      $group: {
        _id: '$zone',
        reportCount: { $sum: 1 },
        riskLevels: { $push: '$riskLevel' },
        lastRiskLevel: { $last: '$riskLevel' },
        lastDescription: { $last: '$description' },
        lastCreatedAt: { $last: '$createdAt' },
      },
    },
    { $sort: { lastCreatedAt: -1 } },
  ])

  const zones: ZoneAgg[] = agg.map((z) => {
    const score = calculateSafetyScore(
      (z.riskLevels as RiskLevel[]).map((r) => ({ riskLevel: r }))
    )
    return {
      name: z._id as string,
      score,
      scoreDisplay: Math.round(score * 10),
      lastRiskLevel: z.lastRiskLevel as RiskLevel,
      lastDescription: z.lastDescription as string,
      lastCreatedAt: z.lastCreatedAt as Date,
      reportCount: z.reportCount as number,
    }
  })

  return { zones }
}

async function getGlobalScore(): Promise<number> {
  await connectDB()
  const agg = await Report.aggregate([
    {
      $group: {
        _id: '$zone',
        riskLevels: { $push: '$riskLevel' },
      },
    },
  ])
  if (agg.length === 0) return 100
  const scores = agg.map((z) =>
    calculateSafetyScore(
      (z.riskLevels as RiskLevel[]).map((r) => ({ riskLevel: r }))
    )
  )
  return Math.round((scores.reduce((a, s) => a + s, 0) / scores.length) * 10)
}

function timeAgo(date: Date): string {
  const diffMs = Date.now() - new Date(date).getTime()
  const mins = Math.round(diffMs / 60000)
  if (mins < 60) return `Hace ${mins} min`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `Hace ${hrs} h`
  return `Hace ${Math.round(hrs / 24)} días`
}

type Props = {
  searchParams: Promise<{ filter?: string; q?: string }>
}

export default async function ExplorarPage({ searchParams }: Props) {
  const { filter: rawFilter, q: rawQ } = await searchParams
  const filter: FilterValue =
    typeof rawFilter === 'string' && isRiskLevel(rawFilter) ? rawFilter : 'Todos'
  const q = typeof rawQ === 'string' ? rawQ.trim().slice(0, 100) : ''

  let zones: ZoneAgg[] = []
  let globalScore = 100
  let fetchError = false

  try {
    const [data, trueGlobalScore] = await Promise.all([
      getZoneData(filter, q),
      getGlobalScore(),
    ])
    zones = data.zones
    globalScore = trueGlobalScore
  } catch (error) {
    console.error('Error fetching zone data:', error)
    fetchError = true
  }

  const avgScore = zones.length > 0 ? zones.reduce((a, z) => a + z.score, 0) / zones.length : 10
  const trendLabel = avgScore >= 7 ? 'Tendencia positiva esta semana' : 'Monitoreo activo en curso'

  return (
    <div className="min-h-screen bg-background relative overflow-hidden text-slate-200">
      <Navbar />

      <main className="max-w-[1280px] mx-auto px-6 py-12 relative z-10 space-y-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="font-brand font-extrabold text-4xl md:text-5xl leading-tight text-text-primary tracking-tight">
              Explorar <span className="text-accent">Zonas</span>
            </h1>
            <p className="text-text-muted text-base leading-relaxed font-sans">
              Visualiza el estado de seguridad en tiempo real de tu comunidad.
            </p>
          </div>
        </div>

        {/* Map block */}
        <InteractiveMapLauncher />

        {/* Filters & Search */}
        <ZoneFilterControls filter={filter} q={q} />

        {/* Zone grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fetchError ? (
            <div className="col-span-full bg-red-900/10 border border-red-500/20 rounded-2xl p-12 text-center flex flex-col items-center gap-4">
              <ShieldCheck className="w-12 h-12 text-red-400" />
              <p className="text-base text-red-300 max-w-md mx-auto">
                Ocurrió un problema al cargar la información. Intenta recargar la página.
              </p>
            </div>
          ) : zones.length === 0 ? (
            <div className="col-span-full bg-white/5 border border-white/5 rounded-2xl p-12 text-center flex flex-col items-center gap-4">
              <ShieldCheck className="w-12 h-12 text-slate-500" />
              <p className="text-base text-slate-400 max-w-md mx-auto">
                {q || filter !== 'Todos'
                  ? 'No se encontraron zonas con los filtros actuales.'
                  : 'No hay datos de zonas aún. La información se generará conforme la comunidad reporte incidentes.'}
              </p>
            </div>
          ) : (
            <>
              {zones.map((z) => (
                <ZoneCard key={z.name} zone={z} />
              ))}

              {/* Seguridad Global card */}
              <div className="bg-accent/10 border border-accent/30 rounded-2xl p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-brand font-bold text-lg text-text-primary">Seguridad Global</h3>
                  <TrendingUp className="w-5 h-5 text-accent" />
                </div>
                <p className="text-sm text-text-secondary font-sans">
                  Estado actual de la ciudad monitoreado por SafeZone.
                </p>
                <div>
                  <span className="font-brand font-extrabold text-5xl text-accent">
                    {globalScore}%
                  </span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5">
                  <div
                    className="bg-accent h-1.5 rounded-full"
                    style={{ width: `${globalScore}%` }}
                  />
                </div>
                <p className="text-xs text-text-muted font-sans">{trendLabel}</p>
              </div>
            </>
          )}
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

function ZoneCard({ zone }: { zone: ZoneAgg }) {
  const scoreColor =
    zone.scoreDisplay >= 80 ? '#4de082' : zone.scoreDisplay >= 50 ? '#8ed5ff' : '#ef4444'

  return (
    <article className="bg-white/5 border border-white/5 backdrop-blur-md rounded-2xl p-6 flex flex-col gap-4 hover:bg-white/8 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-brand font-bold text-lg text-text-primary leading-tight">{zone.name}</h3>
        <SafetyBadge level={zone.lastRiskLevel} />
      </div>

      <p className="text-sm text-text-secondary font-sans line-clamp-2 leading-relaxed flex-1">
        {zone.lastDescription}
      </p>

      <div className="flex items-center gap-1.5 text-xs text-text-disabled font-sans">
        <Clock className="w-3 h-3" />
        <span>{timeAgo(zone.lastCreatedAt)}</span>
      </div>

      <div className="border-t border-white/5 pt-3 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-text-disabled uppercase tracking-wider font-sans">Safety Score</p>
          <p className="font-brand font-extrabold text-2xl mt-0.5" style={{ color: scoreColor }}>
            {zone.scoreDisplay}<span className="text-sm text-text-disabled font-normal">/100</span>
          </p>
        </div>
        <span className="text-xs text-text-disabled font-sans">{zone.reportCount} reporte{zone.reportCount !== 1 ? 's' : ''}</span>
      </div>
    </article>
  )
}
