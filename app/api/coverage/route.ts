import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { createCoverage, listCoverage } from '../../lib/coverageStore'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const publishedOnly = url.searchParams.get('published') === 'true'
  const data = await listCoverage(publishedOnly)
  return NextResponse.json({ data })
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()
  if (!body.title) {
    return NextResponse.json({ error: 'Title is required.' }, { status: 400 })
  }
  const created = await createCoverage(body)
  return NextResponse.json({ data: [created] }, { status: 201 })
}
