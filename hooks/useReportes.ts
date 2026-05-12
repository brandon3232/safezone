'use client'

import useSWR from 'swr'
import { useMapStore } from '../store/map'
import type { IReport } from '../models/Report'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useReportes() {
  const { center, filters } = useMapStore()
  const [lng, lat] = center

  const params = new URLSearchParams({ lng: lng.toString(), lat: lat.toString() })

  const { data, error, isLoading } = useSWR(
    `/api/reportes?${params}`,
    fetcher,
    { refreshInterval: 30_000 }
  )

  const reports = (data?.reports ?? []).filter(
    (r: IReport) => filters.includes(r.riskLevel)
  )

  return {
    reports,
    safetyScore: (data?.safetyScore ?? null) as number | null,
    isLoading,
    error,
  }
}
