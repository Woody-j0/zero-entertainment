import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export interface ServiceBooking {
  id: string
  name: string
  email: string
  phone: string
  service: string
  package_option: string
  estimated_fee: string
  preferred_date: string
  details: string
  status: string
  created_at: string
}

const BOOKINGS_PATH = path.join(process.cwd(), 'data', 'bookings.json')
const memoryBookings: ServiceBooking[] = []

export async function GET() {
  try {
    const { data, error } = await supabaseServer
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) {
      return NextResponse.json({ data })
    }
  } catch {
    // Fallback to local file/memory
  }

  try {
    const raw = await fs.readFile(BOOKINGS_PATH, 'utf8')
    return NextResponse.json({ data: JSON.parse(raw) })
  } catch {
    return NextResponse.json({ data: memoryBookings })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim()
    const phone = String(body.phone || '').trim()
    const service = String(body.service || '').trim()

    if (!name || !phone || !service) {
      return NextResponse.json(
        { error: 'Name, phone/WhatsApp number, and service are required.' },
        { status: 400 }
      )
    }

    const booking: ServiceBooking = {
      id: `ZE-BK-${Math.floor(100000 + Math.random() * 900000)}`,
      name,
      email,
      phone,
      service,
      package_option: String(body.package_option || '').trim(),
      estimated_fee: String(body.estimated_fee || '').trim(),
      preferred_date: String(body.preferred_date || '').trim(),
      details: String(body.details || '').trim(),
      status: 'pending',
      created_at: new Date().toISOString(),
    }

    try {
      const { error } = await supabaseServer.from('bookings').insert([booking])
      if (!error) {
        return NextResponse.json({ success: true, booking }, { status: 201 })
      }
    } catch {
      // Fallback to local JSON persistence
    }

    memoryBookings.unshift(booking)
    try {
      await fs.mkdir(path.dirname(BOOKINGS_PATH), { recursive: true })
      let existing: ServiceBooking[] = []
      try {
        existing = JSON.parse(await fs.readFile(BOOKINGS_PATH, 'utf8'))
      } catch {
        existing = []
      }
      await fs.writeFile(
        BOOKINGS_PATH,
        JSON.stringify([booking, ...existing], null, 2),
        'utf8'
      )
    } catch {
      // Memory fallback already updated
    }

    return NextResponse.json({ success: true, booking }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid booking request.' }, { status: 400 })
  }
}
