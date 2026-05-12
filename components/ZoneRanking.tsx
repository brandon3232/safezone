import type { IReport } from '../models/Report'
import { calculateSafetyScore } from '../lib/safety-score'

type ZoneStat = {
  zone: string
  score: number
  reportCount: number
}

function scoreColor(score: number): string {
  if (score >= 8) return '#4de082'
  if (score >= 5) return '#8ed5ff'
  return '#ef4444'
}

export function ZoneRanking({ zones }: { zones: ZoneStat[] }) {
  return (
    <section className="space-y-4">
      <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '24px', color: '#dae2fd' }}>
        Zonas Seguras Mejor Calificadas
      </h2>
      <div className="space-y-3">
        {zones.map((z, i) => (
          <div
            key={z.zone}
            className="flex items-center justify-between px-5 py-4 rounded-2xl"
            style={{
              background: '#131b2e',
              border: '1px solid rgba(255,255,255,0.05)',
            }}
          >
            <div className="flex items-center gap-4">
              <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '18px', color: '#64748b' }}>
                #{i + 1}
              </span>
              <div>
                <p style={{ fontFamily: 'var(--font-brand)', fontWeight: 700, fontSize: '18px', color: '#dae2fd' }}>
                  {z.zone}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: '12px', color: '#64748b' }}>
                  {z.reportCount} reportes
                </p>
              </div>
            </div>
            <span style={{ fontFamily: 'var(--font-brand)', fontWeight: 900, fontSize: '36px', color: scoreColor(z.score) }}>
              {z.score.toFixed(1)}
            </span>
          </div>
        ))}
        {zones.length === 0 && (
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>
            Sin datos de zona disponibles aún.
          </p>
        )}
      </div>
    </section>
  )
}
