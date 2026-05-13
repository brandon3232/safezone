'use client'

import Map, { Marker, Popup } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useState } from 'react'
import { useMapStore } from '../store/map'
import { useReportes } from '../hooks/useReportes'
import { SafetyBadge } from './SafetyBadge'
import type { IReport } from '../models/Report'

const RISK_COLOR: Record<string, string> = {
  Seguro: '#00b55d',
  Precaución: '#facc15',
  Riesgo: '#ef4444',
}

type ReportWithId = IReport & { _id: string; distance?: number }

export function MapView({ fullscreen = false }: { fullscreen?: boolean }) {
  const { center, zoom, setCenter, setZoom } = useMapStore()
  const { reports } = useReportes()
  const [selected, setSelected] = useState<ReportWithId | null>(null)

  return (
    <>
      <style>{`
        .mapboxgl-popup-content {
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
        .mapboxgl-popup-tip {
          border-top-color: var(--color-dark-card) !important;
          opacity: 0.9;
        }
      `}</style>
      <Map
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{ longitude: center[0], latitude: center[1], zoom }}
        style={{ width: '100%', height: fullscreen ? '100vh' : '500px' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        onMove={(e) => {
          setCenter([e.viewState.longitude, e.viewState.latitude])
          setZoom(e.viewState.zoom)
        }}
      >
        {reports.map((report: ReportWithId) => (
          <Marker
            key={report._id}
            longitude={report.location.coordinates[0]}
            latitude={report.location.coordinates[1]}
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              setSelected(report);
            }}
          >
            <div
              className="w-5 h-5 rounded-full border-[3px] border-[#0b1326] cursor-pointer shadow-[0_0_15px_rgba(0,0,0,0.6)] transition-transform hover:scale-125"
              style={{ backgroundColor: RISK_COLOR[report.riskLevel] }}
            />
          </Marker>
        ))}

        {selected && (
          <Popup
            longitude={selected.location.coordinates[0]}
            latitude={selected.location.coordinates[1]}
            onClose={() => setSelected(null)}
            closeOnClick={false}
            closeButton={false}
            offset={15}
            anchor="bottom"
          >
            <div className="p-4 w-[280px] bg-dark-card/95 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-md">
              <div className="flex items-start justify-between gap-3 mb-2">
                <span className="font-brand font-bold text-sm text-text-primary leading-tight">{(selected as ReportWithId & { zone?: string }).zone ?? selected.title}</span>
                <SafetyBadge level={selected.riskLevel} />
              </div>
              <p className="text-xs text-text-muted leading-relaxed mb-4">{selected.description}</p>
              <button 
                className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs font-semibold text-text-primary transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(null);
                }}
              >
                Cerrar Detalles
              </button>
            </div>
          </Popup>
        )}
      </Map>
    </>
  )
}
