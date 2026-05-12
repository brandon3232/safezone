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

  const labelStyle = {
    fontFamily: 'var(--font-brand)',
    fontWeight: 600,
    fontSize: '14px',
    color: '#dae2fd',
  }

  const inputStyle = {
    background: 'rgba(45, 52, 73, 0.50)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '16px',
    color: '#dae2fd',
    fontFamily: 'var(--font-sans)',
    fontSize: '16px',
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="glass p-8 space-y-5 max-w-2xl mx-auto"
      style={{ borderRadius: '16px' }}
    >
      <div>
        <h2 style={{ fontFamily: 'var(--font-brand)', fontWeight: 800, fontSize: '36px', color: '#ffffff' }}>
          Reportar un Incidente o Zona
        </h2>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: '16px', color: '#bdc8d1', marginTop: '8px' }}>
          Ayuda a tu comunidad informando sobre zonas de riesgo o seguridad.
        </p>
      </div>

      {success && (
        <p className="text-sm px-3 py-2 rounded-lg" style={{ color: '#00b55d', background: 'rgba(0,181,93,0.10)' }}>
          Reporte enviado con éxito.
        </p>
      )}
      {error && (
        <p className="text-sm px-3 py-2 rounded-lg" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.10)' }}>
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <label className="block" style={labelStyle}>Título</label>
        <input
          name="title"
          required
          maxLength={120}
          placeholder="Describe brevemente el incidente"
          className="w-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#38bdf8]"
          style={{ ...inputStyle, height: '55px' }}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block" style={labelStyle}>Descripción</label>
        <textarea
          name="description"
          required
          maxLength={1000}
          rows={4}
          placeholder="Detalles del incidente..."
          className="w-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#38bdf8] resize-none"
          style={{ ...inputStyle, borderRadius: '16px' }}
        />
      </div>

      <div className="space-y-1.5">
        <label className="block" style={labelStyle}>Nivel de riesgo</label>
        <div className="flex gap-3">
          {(['Seguro', 'Precaución', 'Riesgo'] as const).map((level) => (
            <label key={level} className="flex-1 cursor-pointer">
              <input type="radio" name="riskLevel" value={level} required className="sr-only peer" />
              <div
                className="text-center py-3 rounded-2xl border transition-all peer-checked:ring-2 peer-checked:ring-[#38bdf8]"
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '14px',
                  color: '#bdc8d1',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.10)',
                }}
              >
                {level === 'Seguro' ? '🟢' : level === 'Precaución' ? '🟡' : '🔴'} {level}
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block" style={labelStyle}>Imagen (opcional)</label>
        <input
          name="image"
          type="file"
          accept="image/*"
          className="w-full text-sm text-[#94a3b8] file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-white/10 file:text-[#bdc8d1] hover:file:bg-white/20"
        />
      </div>

      <p className="text-xs flex items-center gap-1" style={{ color: '#64748b', fontFamily: 'var(--font-sans)' }}>
        <span>📍</span>
        <span>Ubicación: {lat.toFixed(5)}°, {lng.toFixed(5)}° (desde el mapa del explorador)</span>
      </p>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-4 rounded-2xl disabled:opacity-50 transition-opacity hover:opacity-90 uppercase tracking-wide"
        style={{
          background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
          color: '#001e2c',
          fontFamily: 'var(--font-sans)',
          fontWeight: 900,
          fontSize: '16px',
        }}
      >
        {isPending ? 'Enviando...' : 'Reportar una Zona'}
      </button>
    </form>
  )
}
