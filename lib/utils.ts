import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RiskLevel } from '../models/Report'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isRiskLevel(v: string): v is RiskLevel {
  return v === 'Seguro' || v === 'Precaución' || v === 'Riesgo'
}
