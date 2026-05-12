import Report from '../models/Report'

describe('Report schema', () => {
  it('rejects missing title', async () => {
    const doc = new Report({
      description: 'test',
      riskLevel: 'Riesgo',
      authorId: 'user_123',
      location: { type: 'Point', coordinates: [-99.1, 19.4] },
    })
    await expect(doc.validate()).rejects.toThrow(/title/)
  })

  it('rejects invalid riskLevel', async () => {
    const doc = new Report({
      title: 'Test',
      description: 'test',
      riskLevel: 'Malo',
      authorId: 'user_123',
      location: { type: 'Point', coordinates: [-99.1, 19.4] },
    })
    await expect(doc.validate()).rejects.toThrow(/riskLevel/)
  })

  it('accepts valid Seguro document', async () => {
    const doc = new Report({
      title: 'Zona tranquila',
      description: 'Sin incidentes reportados',
      riskLevel: 'Seguro',
      authorId: 'user_abc',
      location: { type: 'Point', coordinates: [-99.133209, 19.432608] },
    })
    await expect(doc.validate()).resolves.toBeUndefined()
  })

  it('has 2dsphere index on location', () => {
    const indexes = Report.schema.indexes()
    const geo = indexes.find(([fields]: [Record<string, unknown>]) => fields.location === '2dsphere')
    expect(geo).toBeDefined()
  })
})
