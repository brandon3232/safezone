import type { RiskLevel } from '../models/Report'

const STYLES: Record<RiskLevel, string> = {
  Seguro:     'bg-seguro-bg text-seguro-text',
  Precaución: 'bg-precaucion-bg text-precaucion-text',
  Riesgo:     'bg-riesgo-bg text-riesgo-text',
}

export function SafetyBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium tracking-wide uppercase shrink-0 font-sans ${STYLES[level]}`}
    >
      {level}
    </span>
  )
}
