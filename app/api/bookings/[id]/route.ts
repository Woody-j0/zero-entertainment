import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { supabaseServer } from '../../../lib/supabaseServer'
import { requireStaffUser } from '../../../lib/authServer'

export const dynamic = 'force-dynamic'

const BOOKINGS_PATH = path.join(process.cwd(), 'data', 'bookings.json')

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()

  try {
    const { data, error } = await supabaseServer
      .from('bookings')
      .update({ status: body.status })
      .eq('id', id)
      .select()
    if (!error && data && data.length > 0) {
      return NextResponse.json({ data })
    }
  } catch {
    // Fallback to local JSON
  }

  try {
    const raw = await fs.readFile(BOOKINGS_PATH, 'utf8')
    const list = JSON.parse(raw)
    const updated = list.map((b: any) => (b.id === id ? { ...b, status: body.status } : b))
    await fs.writeFile(BOOKINGS_PATH, JSON.stringify(updated, null, 2), 'utf8')
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Booking not found.' }, { status: 404 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params

  try {
    await supabaseServer.from('bookings').delete().eq('id', id)
  } catch {
    // Ignore
  }

  try {
    const raw = await fs.readFile(BOOKINGS_PATH, 'utf8')
    const list = JSON.parse(raw).filter((b: any) => b.id !== id)
    await fs.writeFile(BOOKINGS_PATH, JSON.stringify(list, null, 2), 'utf8')
  } catch {
    // Ignore
  }

  return NextResponse.json({ success: true })
}
