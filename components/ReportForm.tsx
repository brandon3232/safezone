'use client'

import { useRef, useState, useTransition } from 'react'
import { useMapStore } from '../store/map'
import { createReport } from '../lib/actions/report'

export function ReportForm() {
  const { center } = useMapStore()
  const [lng, lat] = center
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(formData: FormData) {
    formData.set('lng', lng.toString())
    formData.set('lat', lat.toString())
    setError(null)
    setSuccess(false)

    startTransition(async () => {
      const result = await createReport(formData)
      if (result.ok) {
        setSuccess(true)
        formRef.current?.reset()
      } else {
        setError(result.error ?? 'Error desconocido')
      }
    })
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="glass p-8 space-y-5 max-w-2xl mx-auto rounded-2xl"
    >
      <div>
        <h2 className="font-brand font-extrabold text-4xl text-white">
          Reportar un Incidente o Zona
        </h2>
        <p className="font-sans text-base text-text-secondary mt-2">
          Ayuda a tu comunidad informando sobre zonas de riesgo o seguridad.
        </p>
      </div>

      {success && (
        <p className="text-sm px-3 py-2 rounded-lg text-seguro-bg bg-seguro-bg/10 font-sans">
          Reporte enviado con éxito.
        </p>
      )}
      {error && (
        <p className="text-sm px-3 py-2 rounded-lg text-riesgo-bg bg-riesgo-bg/10 font-sans">
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">Nombre de la zona o colonia</label>
        <input
          name="zone"
          required
          maxLength={100}
          placeholder="Ej. Colonia La Paz, Centro Histórico..."
          className="w-full h-[55px] px-4 py-3 bg-input/50 border border-white/15 rounded-2xl text-text-primary font-sans text-base focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">Descripción del incidente o situación</label>
        <textarea
          name="description"
          required
          maxLength={1000}
          rows={4}
          placeholder="Describe brevemente lo ocurrido o la situación de la zona..."
          className="w-full px-4 py-3 bg-input/50 border border-white/15 rounded-2xl text-text-primary font-sans text-base focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">Nivel de riesgo</label>
        <div className="flex gap-3">
          {(['Seguro', 'Precaución', 'Riesgo'] as const).map((level) => (
            <label key={level} className="flex-1 cursor-pointer">
              <input type="radio" name="riskLevel" value={level} required className="sr-only peer" />
              <div className="text-center py-3 rounded-2xl border border-white/10 bg-white/5 font-sans text-sm text-text-secondary transition-all peer-checked:ring-2 peer-checked:ring-accent peer-checked:border-accent">
                {level === 'Seguro' ? '🟢' : level === 'Precaución' ? '🟡' : '🔴'} {level}
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">Imagen (opcional)</label>
        <input
          name="image"
          type="file"
          accept="image/*"
          className="w-full text-sm text-text-muted file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-white/10 file:text-text-secondary hover:file:bg-white/20 file:font-sans font-sans"
        />
      </div>

      <p className="text-xs text-text-disabled font-sans flex items-center gap-1">
        <span>📍</span>
        <span>Ubicación: {lat.toFixed(5)}°, {lng.toFixed(5)}° (desde el mapa del explorador)</span>
      </p>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-4 rounded-2xl disabled:opacity-50 transition-opacity hover:opacity-90 uppercase tracking-wide bg-linear-to-br from-accent to-accent-blue text-accent-contrast font-sans font-black text-base shadow-lg"
      >
        {isPending ? 'Enviando...' : 'Reportar una Zona'}
      </button>
    </form>
  )
}
