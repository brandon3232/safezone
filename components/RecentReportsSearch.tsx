'use client'

import { useRouter } from 'next/navigation'
import { Search, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { ReportCard } from './ReportCard'
import type { IReport } from '../models/Report'

type Props = {
  reports: (IReport & { _id: string })[]
  zone: string
}

export function RecentReportsSearch({ reports, zone }: Props) {
  const router = useRouter()

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const q = (data.get('zone') as string).trim().slice(0, 100)
    router.push(q ? `/?zone=${encodeURIComponent(q)}` : '/', { scroll: false })
  }

  function handleExplorar() {
    const qs = zone ? `?q=${encodeURIComponent(zone)}` : ''
    router.push(`/explorar${qs}`)
  }

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white/5 border border-white/5 backdrop-blur-md flex items-center p-2 rounded-2xl gap-3"
      >
        <div className="pl-3 text-slate-400">
          <Search className="w-5 h-5" />
        </div>
        <input
          name="zone"
          type="text"
          defaultValue={zone}
          placeholder="Buscar colonias o zonas..."
          className="flex-1 bg-transparent border-none outline-none text-slate-200 placeholder:text-slate-500 font-sans text-base"
        />
        <button
          type="button"
          onClick={handleExplorar}
          className="bg-card-active hover:bg-card-active-hover transition-colors text-accent-light px-6 py-2 rounded-xl font-medium font-sans"
        >
          Explorar
        </button>
      </form>

      {/* Section header */}
      <div className="flex items-center justify-between">
        <h2 className="font-brand font-bold text-2xl text-text-primary flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-accent-pink" />
          {zone ? `Últimos reportes en "${zone}"` : 'Reportes Recientes'}
        </h2>
        <Link href="/explorar" className="text-accent-light text-sm font-medium hover:underline">
          Ver todos
        </Link>
      </div>

      {/* Reports grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.length === 0 ? (
          <div className="col-span-1 md:col-span-2 bg-white/5 border border-white/5 rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3">
            <ShieldCheck className="w-10 h-10 text-slate-500" />
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              {zone
                ? `No se encontraron reportes para la zona "${zone}".`
                : 'No hay reportes recientes. ¡Sé el primero en contribuir para mantener tu comunidad segura!'}
            </p>
          </div>
        ) : (
          reports.map((r) => <ReportCard key={r._id} report={r} />)
        )}
      </div>
    </div>
  )
}
