'use client'

import Map, { Marker } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useState } from 'react'
import { MapPin } from 'lucide-react'

type Props = {
  initialCenter: [number, number]
  onChange: (coords: [number, number]) => void
}

export function LocationPicker({ initialCenter, onChange }: Props) {
  const [marker, setMarker] = useState<[number, number]>(initialCenter)

  function place(lng: number, lat: number) {
    const coords: [number, number] = [lng, lat]
    setMarker(coords)
    onChange(coords)
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10">
      <Map
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        initialViewState={{ longitude: initialCenter[0], latitude: initialCenter[1], zoom: 14 }}
        style={{ width: '100%', height: '220px', cursor: 'crosshair' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        onClick={(e) => place(e.lngLat.lng, e.lngLat.lat)}
      >
        <Marker
          longitude={marker[0]}
          latitude={marker[1]}
          draggable
          onDragEnd={(e) => place(e.lngLat.lng, e.lngLat.lat)}
        >
          <MapPin className="w-6 h-6 text-accent-pink -translate-y-3" />
        </Marker>
      </Map>
      <p className="text-xs text-slate-400 font-mono px-3 py-1.5 bg-white/5 border-t border-white/10">
        Lat: {marker[1].toFixed(5)}°, Lng: {marker[0].toFixed(5)}°
      </p>
    </div>
  )
}
