import Image from 'next/image'
import { SafetyBadge } from './SafetyBadge'
import type { IReport } from '../models/Report'

type Props = { report: IReport & { _id: string; distance?: number } }

export function ReportCard({ report }: Props) {
  const date = new Date(report.createdAt).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <article className="glass p-4 flex gap-4 hover:bg-white/10 transition-colors">
      {report.imageUrl && (
        <div className="shrink-0 w-20 h-20 rounded-xl overflow-hidden relative">
          <Image src={report.imageUrl} alt={report.title} fill className="object-cover" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3
            className="truncate text-[#dae2fd]"
            style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '18px' }}
          >
            {report.title}
          </h3>
          <SafetyBadge level={report.riskLevel} />
        </div>
        <p
          className="line-clamp-2 text-[#bdc8d1]"
          style={{ fontFamily: 'var(--font-sans)', fontSize: '14px' }}
        >
          {report.description}
        </p>
        <div className="flex gap-4 mt-2" style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: '#64748b' }}>
          <span>{date}</span>
          {report.distance !== undefined && (
            <span>{(report.distance / 1000).toFixed(1)} km</span>
          )}
        </div>
        <button
          className="mt-1 text-left"
          style={{ fontFamily: 'var(--font-sans)', fontWeight: 500, fontSize: '12px', color: '#8ed5ff' }}
        >
          Detalles del reporte
        </button>
      </div>
    </article>
  )
}
