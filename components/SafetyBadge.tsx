import type { RiskLevel } from '../models/Report'

const STYLES: Record<RiskLevel, string> = {
  Seguro:     'bg-[#00b55d] text-[#003919]',
  Precaución: 'bg-[rgba(255,188,186,0.20)] text-[#facc15]',
  Riesgo:     'bg-[#ef4444] text-white',
}

export function SafetyBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${STYLES[level]}`}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {level}
    </span>
  )
}
