import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { connectDB } from '../../../../lib/db'
import Report from '../../../../models/Report'

export async function GET() {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  await connectDB()

  const reports = await Report.find({ authorId: userId })
    .sort({ createdAt: -1 })
    .lean()

  return NextResponse.json({ reports })
}
