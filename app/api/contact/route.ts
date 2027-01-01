import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { createContactMessage, listContactMessages } from '../../lib/contactStore'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  await requireStaffUser(req)
  const messages = await listContactMessages()
  return NextResponse.json({ data: messages })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    const phone = typeof body?.phone === 'string' ? body.phone.trim() : ''
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : 'General Inquiry'
    const message = typeof body?.message === 'string' ? body.message.trim() : ''

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Please fill in your name, email, and message.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const created = await createContactMessage({ name, email, phone, subject, message })
    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
}
