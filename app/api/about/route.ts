import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { readAboutContent, saveAboutContent } from '../../lib/aboutStore'
import type { AboutContent } from '../../lib/aboutTypes'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await readAboutContent()
  return NextResponse.json({ data })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = (await req.json()) as AboutContent
  const saved = await saveAboutContent(body)
  return NextResponse.json({ success: true, data: saved })
}
