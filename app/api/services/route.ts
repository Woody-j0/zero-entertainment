import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import {
  readServicesCatalog,
  saveServicesCatalog,
  ServiceItem,
} from '../../lib/servicesCatalog'

export const dynamic = 'force-dynamic'

export async function GET() {
  const services = await readServicesCatalog()
  return NextResponse.json({ data: services })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()
  if (!Array.isArray(body.services)) {
    return NextResponse.json({ error: 'services array is required.' }, { status: 400 })
  }
  const saved = await saveServicesCatalog(body.services as ServiceItem[])
  return NextResponse.json({ success: true, data: saved })
}
