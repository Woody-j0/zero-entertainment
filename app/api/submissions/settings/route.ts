import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import {
  readSubmissionSettings,
  saveSubmissionSettings,
  type SubmissionSettings,
} from '../../../lib/submissionStore'

export const dynamic = 'force-dynamic'

export async function GET() {
  const settings = await readSubmissionSettings()
  return NextResponse.json({ data: settings })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = (await req.json()) as SubmissionSettings
  const saved = await saveSubmissionSettings(body)
  return NextResponse.json({ success: true, data: saved })
}
