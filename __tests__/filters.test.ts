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
