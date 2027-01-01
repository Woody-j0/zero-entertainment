import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { readFootballHub, saveFootballHub } from '../../lib/footballStore'
import type { FootballHubData } from '../../lib/footballTypes'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await readFootballHub()
  return NextResponse.json({ data })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = (await req.json()) as FootballHubData
  const saved = await saveFootballHub(body)
  return NextResponse.json({ success: true, data: saved })
}
