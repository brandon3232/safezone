'use client'

import useSWR from 'swr'
import type { IReport } from '../models/Report'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useMisReportes() {
  const { data, error, isLoading, mutate } = useSWR('/api/reportes/mios', fetcher)
  return {
    reports: (data?.reports ?? []) as IReport[],
    isLoading,
    error,
    mutate,
  }
}
