import { ShieldCheck } from 'lucide-react'

type ZoneStat = {
  zone: string
  score: number
  reportCount: number
}

function scoreClass(score: number): string {
  if (score >= 8) return 'text-accent-green'
  if (score >= 5) return 'text-accent-light'
  return 'text-riesgo-bg'
}

export function ZoneRanking({ zones }: { zones: ZoneStat[] }) {
  return (
    <section className="space-y-6">
      <h2 className="font-brand font-bold text-2xl text-text-primary flex items-center gap-3">
        <ShieldCheck className="w-6 h-6 text-accent-green" />
        Zonas Seguras Mejor Calificadas
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {zones.map((z) => (
          <div
            key={z.zone}
            className="bg-dark-card border border-white/5 rounded-2xl p-6 flex flex-col gap-4 relative"
          >
            <div className={`font-brand font-extrabold text-4xl ${scoreClass(z.score)}`}>
              {z.score.toFixed(1)}
            </div>
            <div>
              <p className="font-sans font-medium text-base text-text-primary">
                {z.zone}
              </p>
              <p className="font-sans text-xs text-slate-400 mt-1">
                Calificación de seguridad
              </p>
            </div>
          </div>
        ))}
        {zones.length === 0 && (
          <div className="col-span-1 md:col-span-3 bg-white/5 border border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center gap-3">
            <ShieldCheck className="w-10 h-10 text-slate-500" />
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Sin datos de zonas disponibles aún. Las calificaciones se generarán conforme la comunidad reporte incidentes.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
