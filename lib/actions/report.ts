'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidateTag } from 'next/cache'
import { connectDB } from '../db'
import Report from '../../models/Report'
import { uploadImage } from '../cloudinary'
import type { RiskLevel } from '../../models/Report'

export async function createReport(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'No autenticado' }

  const zone = formData.get('zone') as string
  const description = formData.get('description') as string
  const riskLevel = formData.get('riskLevel') as RiskLevel
  const lng = parseFloat(formData.get('lng') as string)
  const lat = parseFloat(formData.get('lat') as string)
  const imageFile = formData.get('image') as File | null

  if (!zone || !description || !riskLevel || isNaN(lng) || isNaN(lat)) {
    return { ok: false, error: 'Campos requeridos faltantes' }
  }

  let imageUrl: string | undefined

  if (imageFile && imageFile.size > 0) {
    const buffer = Buffer.from(await imageFile.arrayBuffer())
    try {
      imageUrl = await uploadImage(buffer)
    } catch {
      return { ok: false, error: 'Error al subir imagen' }
    }
  }

  await connectDB()

  await Report.create({
    title: zone,
    zone,
    description,
    riskLevel,
    status: 'verified',
    authorId: userId,
    imageUrl,
    location: { type: 'Point', coordinates: [lng, lat] },
  })

  revalidateTag('reportes', 'max')

  return { ok: true }
}

export async function deleteReport(
  reportId: string
): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'No autenticado' }

  await connectDB()

  const report = await Report.findById(reportId)
  if (!report) return { ok: false, error: 'Reporte no encontrado' }
  if (report.authorId !== userId) return { ok: false, error: 'Sin permiso' }

  await Report.findByIdAndDelete(reportId)
  revalidateTag('reportes', 'max')

  return { ok: true }
}
