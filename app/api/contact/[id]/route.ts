import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import {
  deleteContactMessage,
  updateContactMessage,
  type ContactMessageStatus,
} from '../../../lib/contactStore'

export const dynamic = 'force-dynamic'

const VALID_STATUSES: ContactMessageStatus[] = ['new', 'read', 'replied', 'archived']

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()

  const status = VALID_STATUSES.includes(body?.status) ? body.status : undefined
  const adminNote = typeof body?.adminNote === 'string' ? body.adminNote : undefined

  const updated = await updateContactMessage(id, { status, adminNote })
  if (!updated) {
    return NextResponse.json({ error: 'Message not found.' }, { status: 404 })
  }
  return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const deleted = await deleteContactMessage(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Message not found.' }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
