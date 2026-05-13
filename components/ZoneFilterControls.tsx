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
    router.push(buildFilterHref(filter, newQ), { scroll: false })
  }

  return (
    <div className="flex flex-col md:flex-row justify-between gap-4 items-center">
      <div className="flex bg-dark-card border border-white/5 rounded-full p-1 overflow-x-auto w-full md:w-auto">
        {FILTERS.map((f) => (
          <Link
            key={f}
            href={buildFilterHref(f, q)}
            scroll={false}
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
