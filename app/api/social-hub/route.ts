import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { saveSocialHub } from '../../lib/socialHubStore'
import { syncSocialHubFeeds } from '../../lib/socialSync'
import type { SocialHubData } from '../../lib/socialHubTypes'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await syncSocialHubFeeds(false)
  return NextResponse.json({ data })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = (await req.json()) as SocialHubData
  const saved = await saveSocialHub(body)
  return NextResponse.json({ success: true, data: saved })
}
