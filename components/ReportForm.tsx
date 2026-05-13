'use client'

import { useRef, useState, useTransition } from 'react'
import { useMapStore } from '../store/map'
import { createReport } from '../lib/actions/report'
import { LocationPicker } from './LocationPicker'
import { X, ImageIcon } from 'lucide-react'

export function ReportForm() {
  const { center } = useMapStore()
  const [pickedLocation, setPickedLocation] = useState<[number, number]>(center)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageName, setImageName] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      setImageName(file.name)
    } else {
      setImagePreview(null)
      setImageName(null)
    }
  }

  function clearImage() {
    setImagePreview(null)
    setImageName(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleSubmit(formData: FormData) {
    const [lng, lat] = pickedLocation
    formData.set('lng', lng.toString())
    formData.set('lat', lat.toString())
    setError(null)
    setSuccess(false)

    startTransition(async () => {
      const result = await createReport(formData)
      if (result.ok) {
        setSuccess(true)
        setImagePreview(null)
        setImageName(null)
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

      {/* Location picker */}
      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">
          Ubicación del incidente
        </label>
        <p className="text-xs text-text-disabled font-sans">
          Haz clic en el mapa o arrastra el marcador para ajustar la ubicación exacta.
        </p>
        <LocationPicker
          initialCenter={center}
          onChange={setPickedLocation}
        />
      </div>

      {/* Image upload */}
      <div className="space-y-1.5">
        <label className="block font-brand font-semibold text-sm text-text-primary">
          Imagen (opcional)
        </label>

        {imagePreview ? (
          <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-white/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="Vista previa"
              className="w-full max-h-48 object-cover"
            />
            <div className="px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-xs text-slate-400 font-sans truncate">{imageName}</span>
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="shrink-0 p-1 rounded-lg bg-white/10 hover:bg-riesgo-bg/20 text-slate-400 hover:text-riesgo-bg transition-colors"
                aria-label="Eliminar imagen"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              ref={fileInputRef}
              name="image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>
        ) : (
          <label className="flex items-center justify-center gap-3 w-full h-[55px] px-4 py-3 bg-input/50 border border-white/15 border-dashed rounded-2xl text-text-muted font-sans text-sm cursor-pointer hover:bg-white/5 transition-colors">
            <ImageIcon className="w-4 h-4" />
            <span>Seleccionar imagen...</span>
            <input
              ref={fileInputRef}
              name="image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}
      </div>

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
