# Filters & Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire up functional search and filters on `/` (client-side in-place) and `/explorar` (URL searchParams server-side).

**Architecture:** `/explorar` reads async `searchParams`, filters MongoDB aggregate with `$match`, renders `ZoneFilterControls` (client component for pills+form). Homepage extracts `RecentReportsSearch` (client component) that owns the search bar + reports grid together — since they share state they must live in the same component; the search bar moves from the hero right-column to above the reports in the left column.

**Tech Stack:** Next.js 16 App Router, React 19, Mongoose, TypeScript strict, Tailwind design tokens from `app/globals.css`.

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `lib/utils.ts` | **MODIFY** | Add `isRiskLevel` type guard |
| `__tests__/filters.test.ts` | **CREATE** | Unit tests for `isRiskLevel` |
| `components/ZoneFilterControls.tsx` | **CREATE** | Client component — filter pills + search form for `/explorar` |
| `app/explorar/page.tsx` | **MODIFY** | Async searchParams, `getZoneData(filter, q)`, swap filter UI |
| `components/RecentReportsSearch.tsx` | **CREATE** | Client component — search bar + report cards grid for `/` |
| `app/page.tsx` | **MODIFY** | Remove hero search bar, render `RecentReportsSearch` in left col, fix "Ver todos" href |

---

## Task 1: `isRiskLevel` type guard + tests

**Files:**
- Modify: `lib/utils.ts`
- Create: `__tests__/filters.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/filters.test.ts
import { isRiskLevel } from '../lib/utils'

describe('isRiskLevel', () => {
  it('returns true for Seguro', () => expect(isRiskLevel('Seguro')).toBe(true))
  it('returns true for Precaución', () => expect(isRiskLevel('Precaución')).toBe(true))
  it('returns true for Riesgo', () => expect(isRiskLevel('Riesgo')).toBe(true))
  it('returns false for Todos', () => expect(isRiskLevel('Todos')).toBe(false))
  it('returns false for empty string', () => expect(isRiskLevel('')).toBe(false))
  it('returns false for lowercase seguro', () => expect(isRiskLevel('seguro')).toBe(false))
  it('returns false for arbitrary string', () => expect(isRiskLevel('random')).toBe(false))
})
```

- [ ] **Step 2: Run test — expect FAIL**

```bash
pnpm jest __tests__/filters.test.ts --no-coverage
```

Expected: `Cannot find module '../lib/utils'` or `isRiskLevel is not a function`.

- [ ] **Step 3: Add `isRiskLevel` to `lib/utils.ts`**

Open `lib/utils.ts` and append after the `cn` function:

```typescript
import type { RiskLevel } from '../models/Report'

export function isRiskLevel(v: string): v is RiskLevel {
  return v === 'Seguro' || v === 'Precaución' || v === 'Riesgo'
}
```

> Note: `lib/utils.ts` already imports `clsx` and `twMerge` at the top. Add the `import type` line after those imports.

- [ ] **Step 4: Run test — expect PASS**

```bash
pnpm jest __tests__/filters.test.ts --no-coverage
```

Expected: 7 passing tests.

- [ ] **Step 5: Commit**

```bash
git add lib/utils.ts __tests__/filters.test.ts
git commit -m "feat: isRiskLevel type guard + tests"
```

---

## Task 2: `ZoneFilterControls` client component

**Files:**
- Create: `components/ZoneFilterControls.tsx`

This component replaces the hardcoded filter pills + static search input in `app/explorar/page.tsx`. Filter pills are `<Link>` components that build URLs. Search is a `<form>` that calls `router.push` on submit. No `useState` — all state lives in the URL (received as props from the server component).

- [ ] **Step 1: Create `components/ZoneFilterControls.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import type { RiskLevel } from '../models/Report'

export type FilterValue = RiskLevel | 'Todos'

type Props = {
  filter: FilterValue
  q: string
}

const FILTERS: FilterValue[] = ['Todos', 'Seguro', 'Precaución', 'Riesgo']

export function buildFilterHref(filter: FilterValue, q: string): string {
  const params = new URLSearchParams()
  if (filter !== 'Todos') params.set('filter', filter)
  if (q) params.set('q', q)
  const qs = params.toString()
  return `/explorar${qs ? `?${qs}` : ''}`
}

export function ZoneFilterControls({ filter, q }: Props) {
  const router = useRouter()

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const newQ = (data.get('q') as string).trim().slice(0, 100)
    router.push(buildFilterHref(filter, newQ))
  }

  return (
    <div className="flex flex-col md:flex-row justify-between gap-4 items-center">
      <div className="flex bg-dark-card border border-white/5 rounded-full p-1 overflow-x-auto w-full md:w-auto">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={buildFilterHref(f, q)}
            className={`px-6 py-2 rounded-full font-medium text-sm transition-colors whitespace-nowrap ${
              f === filter
                ? 'bg-accent text-accent-contrast font-bold'
                : 'text-text-muted hover:bg-white/5'
            }`}
          >
            {f}
          </Link>
        ))}
      </div>

      <form
        onSubmit={handleSearch}
        className="w-full md:max-w-xs bg-dark-card border border-white/5 rounded-full flex items-center px-4 py-2 gap-3"
      >
        <Search className="w-4 h-4 text-text-disabled shrink-0" />
        <input
          name="q"
          type="text"
          defaultValue={q}
          placeholder="Buscar zona o colonia..."
          className="bg-transparent border-none outline-none text-sm text-text-primary placeholder:text-text-disabled w-full"
        />
      </form>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm tsc --noEmit
```

Expected: no errors related to `ZoneFilterControls.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/ZoneFilterControls.tsx
git commit -m "feat: ZoneFilterControls client component for /explorar filters"
```

---

## Task 3: Update `app/explorar/page.tsx`

**Files:**
- Modify: `app/explorar/page.tsx`

Changes: (1) `getZoneData` accepts `filter` + `q`, adds `$match` before `$group`. (2) Page reads async `searchParams`. (3) Replace hardcoded filter+search UI with `<ZoneFilterControls>`.

- [ ] **Step 1: Replace the full file**

```tsx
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
): Promise<{ zones: ZoneAgg[]; globalScore: number }> {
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

  const globalScore =
    zones.length > 0
      ? Math.round((zones.reduce((acc, z) => acc + z.score, 0) / zones.length) * 10)
      : 100

  return { zones, globalScore }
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
    const data = await getZoneData(filter, q)
    zones = data.zones
    globalScore = data.globalScore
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/explorar/page.tsx
git commit -m "feat: /explorar — async searchParams, MongoDB filter by riskLevel+zone, ZoneFilterControls"
```

---

## Task 4: `RecentReportsSearch` client component

**Files:**
- Create: `components/RecentReportsSearch.tsx`

This component owns the search bar AND the reports grid so both can react to the same `query` state. It replaces the hero search bar and the `recent.map` grid in `app/page.tsx`. The "Explorar" button navigates to `/explorar?q=<query>`.

- [ ] **Step 1: Create `components/RecentReportsSearch.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { ReportCard } from './ReportCard'
import type { IReport } from '../models/Report'

type Props = {
  reports: (IReport & { _id: string })[]
}

export function RecentReportsSearch({ reports }: Props) {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const trimmed = query.trim()

  const filtered = trimmed
    ? reports.filter((r) => {
        const q = trimmed.toLowerCase()
        return (
          r.zone.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        )
      })
    : reports

  function handleExplorar() {
    const qs = trimmed ? `?q=${encodeURIComponent(trimmed)}` : ''
    router.push(`/explorar${qs}`)
  }

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="bg-white/5 border border-white/5 backdrop-blur-md flex items-center p-2 rounded-2xl gap-3">
        <div className="pl-3 text-slate-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar colonias o zonas..."
          className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder:text-slate-500 font-sans text-base"
        />
        <button
          onClick={handleExplorar}
          className="bg-card-active hover:bg-card-active-hover transition-colors text-accent-light px-6 py-2 rounded-xl font-medium font-sans"
        >
          Explorar
        </button>
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between">
        <h2 className="font-brand font-bold text-2xl text-text-primary flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-accent-pink" />
          Reportes Recientes Cerca de Ti
        </h2>
        <Link href="/explorar" className="text-accent-light text-sm font-medium hover:underline">
          Ver todos
        </Link>
      </div>

      {/* Reports grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-1 md:col-span-2 bg-white/5 border border-white/5 rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3">
            <ShieldCheck className="w-10 h-10 text-slate-500" />
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              {trimmed
                ? `No se encontraron reportes para "${trimmed}".`
                : 'No hay reportes recientes en tu área. ¡Sé el primero en contribuir para mantener tu comunidad segura!'}
            </p>
          </div>
        ) : (
          filtered.map((r) => <ReportCard key={r._id} report={r} />)
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/RecentReportsSearch.tsx
git commit -m "feat: RecentReportsSearch client component — search bar + in-place filtering"
```

---

## Task 5: Update `app/page.tsx`

**Files:**
- Modify: `app/page.tsx`

Changes: (1) Remove hero right-column search bar div. (2) Remove inline `recent.map` grid + section header. (3) Render `<RecentReportsSearch reports={recent} />` in the left column. (4) Remove unused `Search` lucide import. The `fetchError` branch in the left column is now handled inside `RecentReportsSearch` (it passes an empty array — the empty state renders).

- [ ] **Step 1: Replace the full file**

```tsx
import { Navbar } from '../components/Navbar'
import { ReportCard } from '../components/ReportCard'
import { ZoneRanking } from '../components/ZoneRanking'
import { RecentReportsSearch } from '../components/RecentReportsSearch'
import { connectDB } from '../lib/db'
import Report, { type IReport } from '../models/Report'
import { calculateSafetyScore } from '../lib/safety-score'
import { MapPin, CheckCircle2, Map as MapIcon, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import type { Types } from 'mongoose'
import type { RiskLevel } from '../models/Report'

export default async function HomePage() {
  let recent: (IReport & { _id: string })[] = []
  let topZones: { zone: string; score: number; reportCount: number }[] = []

  try {
    await connectDB()
    const docs = await Report.find()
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
            <RecentReportsSearch reports={recent} />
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
```

> **Note on layout:** The hero right-column search bar is removed. `RecentReportsSearch` renders its own search bar at the top of the left column, above the section header. This keeps the search+grid in the same client component (required for shared state). The hero is now title-only — consistent with the mobile layout that already stacks vertically.

> **Note on `fetchError`:** The `fetchError` flag is removed. On DB error, `recent` stays `[]`. `RecentReportsSearch` renders the empty state for an empty array, which is the correct behavior.

> **Note on unused import:** `ReportCard` is no longer imported directly in `page.tsx` (it's used inside `RecentReportsSearch`). Remove it if TypeScript warns — it's already removed in the code above.

- [ ] **Step 2: Verify TypeScript compiles**

```bash
pnpm tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Run full test suite**

```bash
pnpm jest --no-coverage
```

Expected: all tests pass including the new `filters.test.ts`.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: homepage — RecentReportsSearch replaces static search+grid, fix Ver todos → /explorar"
```

---

## Verification

After all tasks complete, start dev server and verify manually:

```bash
pnpm dev
```

**Homepage (`/`):**
- [ ] Type "centro" in search → only matching reports appear instantly
- [ ] Clear input → all 4 reports reappear  
- [ ] Click "Explorar" with text → navigates to `/explorar?q=centro`
- [ ] Click "Explorar" without text → navigates to `/explorar`

**Explorar (`/explorar`):**
- [ ] Click "Seguro" pill → URL becomes `/explorar?filter=Seguro`, only Seguro zones shown
- [ ] Click "Todos" pill → returns to `/explorar`, all zones shown
- [ ] Type in search + press Enter → URL becomes `/explorar?q=<text>`, zones filtered by name
- [ ] Combine filter + search → `/explorar?filter=Riesgo&q=centro`
- [ ] Back button → returns to previous filter state correctly
- [ ] Direct URL `/explorar?filter=Riesgo` → correct pill highlighted, zones filtered
