import type { RiskLevel } from '../models/Report'

const DELTA: Record<RiskLevel, number> = {
  Riesgo: -1.5,
  Precaución: -0.5,
  Seguro: +0.2,
}

export function calculateSafetyScore(reports: Array<{ riskLevel: RiskLevel }>): number {
  const raw = reports.reduce((acc, r) => acc + DELTA[r.riskLevel], 10.0)
  return Math.min(10.0, Math.max(0, raw))
}
