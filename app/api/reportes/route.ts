import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '../../../lib/db'
import Report from '../../../models/Report'
import type { RiskLevel } from '../../../models/Report'
import { calculateSafetyScore } from '../../../lib/safety-score'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const lng = parseFloat(searchParams.get('lng') ?? '')
  const lat = parseFloat(searchParams.get('lat') ?? '')

  await connectDB()

  let reports: unknown[]

  if (!isNaN(lng) && !isNaN(lat)) {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    reports = await Report.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distance',
          maxDistance: 2000,
          query: { createdAt: { $gte: sevenDaysAgo } },
          spherical: true,
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: 50 },
      {
        $project: {
          title: 1, description: 1, riskLevel: 1,
          zone: 1, status: 1, imageUrl: 1,
          authorId: 1, location: 1, distance: 1, createdAt: 1,
        },
      },
    ])
  } else {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    reports = await Report.find({ createdAt: { $gte: thirtyDaysAgo } })
      .sort({ createdAt: -1 })
      .limit(200)
      .select('title description riskLevel zone status imageUrl authorId location createdAt')
      .lean()
  }

  const safetyScore = calculateSafetyScore(reports as { riskLevel: RiskLevel }[])

  return NextResponse.json({ reports, safetyScore }, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
