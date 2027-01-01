import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { readFashionHub, saveFashionHub } from '../../lib/fashionStore'
import type { FashionHubData } from '../../lib/fashionTypes'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await readFashionHub()
  return NextResponse.json({ data })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = (await req.json()) as FashionHubData
  const saved = await saveFashionHub(body)
  return NextResponse.json({ success: true, data: saved })
}
