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
          onClick={() => setSelected(report)}
        >
          <div
            className="w-4 h-4 rounded-full border-2 border-white cursor-pointer shadow-lg"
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
        >
          <div className="p-2 max-w-xs">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-sm">{selected.title}</span>
              <SafetyBadge level={selected.riskLevel} />
            </div>
            <p className="text-xs text-slate-600">{selected.description}</p>
          </div>
        </Popup>
      )}
    </Map>
  )
}
