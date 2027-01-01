import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import { syncSocialHubFeeds } from '../../../lib/socialSync'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  await requireStaffUser(req)
  const data = await syncSocialHubFeeds(true)
  return NextResponse.json({ success: true, data })
}
