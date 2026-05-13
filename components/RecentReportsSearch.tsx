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
