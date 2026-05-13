'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Map as MapIcon, ArrowLeft } from 'lucide-react'
import { MapView } from './MapView'

export function InteractiveMapLauncher() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="bg-dark-card border border-white/5 rounded-3xl h-[350px] overflow-hidden relative flex items-center justify-center group shadow-2xl cursor-pointer"
        role="button"
        tabIndex={0}
      >
        <div className="absolute inset-0 opacity-30 mix-blend-luminosity bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center transition-transform duration-1000 group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-background/90 via-transparent to-background/30" />
        
        <div className="relative z-10 bg-card-active/90 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 transition-colors hover:bg-card-active-hover/90 shadow-xl">
          <MapIcon className="w-8 h-8 text-accent-light" />
          <div className="text-center">
            <h3 className="font-brand font-bold text-text-primary text-lg">Mapa Interactivo</h3>
            <p className="text-accent-light text-xs font-medium underline underline-offset-2">Abrir Vista Pantalla Completa</p>
          </div>
        </div>
      </div>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-9999 bg-background">
          <MapView fullscreen={true} />
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-6 left-6 z-10000 flex items-center gap-2 bg-dark-card/90 border border-white/10 px-5 py-2.5 rounded-full text-text-primary hover:bg-card-active transition-colors shadow-2xl backdrop-blur-md font-brand font-medium pointer-events-auto"
            aria-label="Volver a Explorar"
          >
            <ArrowLeft className="w-5 h-5 text-accent-light" />
            <span>Volver a Explorar</span>
          </button>
        </div>,
        document.body
      )}
    </>
  )
}
