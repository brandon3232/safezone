import { calculateSafetyScore } from '../lib/safety-score'
import type { RiskLevel } from '../models/Report'

describe('calculateSafetyScore', () => {
  it('returns 10.0 with no reports', () => {
    expect(calculateSafetyScore([])).toBe(10.0)
  })

  it('deducts 1.5 per Riesgo', () => {
    expect(calculateSafetyScore([{ riskLevel: 'Riesgo' }])).toBe(8.5)
  })

  it('deducts 0.5 per Precaución', () => {
    expect(calculateSafetyScore([{ riskLevel: 'Precaución' }])).toBe(9.5)
  })

  it('adds 0.2 per Seguro, caps at 10.0', () => {
    const reports = [{ riskLevel: 'Seguro' as RiskLevel }, { riskLevel: 'Seguro' as RiskLevel }]
    expect(calculateSafetyScore(reports)).toBe(10.0)
  })

  it('never goes below 0', () => {
    const reports = Array(10).fill({ riskLevel: 'Riesgo' as RiskLevel })
    expect(calculateSafetyScore(reports)).toBe(0)
  })

  it('handles mixed: Riesgo + Precaución + Seguro', () => {
    const reports = [
      { riskLevel: 'Riesgo' as RiskLevel },
      { riskLevel: 'Precaución' as RiskLevel },
      { riskLevel: 'Seguro' as RiskLevel },
    ]
    expect(calculateSafetyScore(reports)).toBeCloseTo(8.2)
  })
})
