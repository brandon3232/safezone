import { create } from 'zustand'
import type { RiskLevel } from '../models/Report'

interface MapState {
  center: [number, number]
  zoom: number
  filters: RiskLevel[]
  setCenter: (center: [number, number]) => void
  setZoom: (zoom: number) => void
  setFilters: (filters: RiskLevel[]) => void
}

export const useMapStore = create<MapState>((set) => ({
  center: [-98.2063, 19.0414],
  zoom: 12,
  filters: ['Seguro', 'Precaución', 'Riesgo'],
  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setFilters: (filters) => set({ filters }),
}))
