import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import { sanitizeStreamingLinks } from '../../../lib/songStreamingLinks'
import {
  deleteSubmission,
  updateSubmission,
  type PaymentStatus,
  type SubmissionStatus,
} from '../../../lib/submissionStore'

export const dynamic = 'force-dynamic'

const VALID_STATUSES: SubmissionStatus[] = [
  'pending',
  'reviewing',
  'approved',
  'published',
  'declined',
]

const VALID_PAYMENT_STATUSES: PaymentStatus[] = ['unverified', 'verified', 'rejected']

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()

  const status = VALID_STATUSES.includes(body?.status) ? body.status : undefined
  const paymentStatus = VALID_PAYMENT_STATUSES.includes(body?.paymentStatus)
    ? body.paymentStatus
    : undefined
  const adminNote = typeof body?.adminNote === 'string' ? body.adminNote : undefined
  const streaming_links =
    body?.streaming_links !== undefined
      ? sanitizeStreamingLinks(body.streaming_links)
      : undefined

  const updated = await updateSubmission(id, {
    status,
    paymentStatus,
    adminNote,
    streaming_links,
  })
  if (!updated) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 })
  }
  return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const deleted = await deleteSubmission(id)
  if (!deleted) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
