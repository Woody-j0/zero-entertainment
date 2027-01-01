import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import { deleteCoverage, updateCoverage } from '../../../lib/coverageStore'

export const dynamic = 'force-dynamic'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()
  const updated = await updateCoverage(id, body)
  return NextResponse.json({ data: updated ? [updated] : [] })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  await deleteCoverage(id)
  return NextResponse.json({ success: true })
}
