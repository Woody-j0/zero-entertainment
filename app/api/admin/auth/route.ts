import { NextResponse } from 'next/server'
import { signAdminToken, verifyAdminToken } from '../../../lib/authServer'
import { supabaseServer } from '../../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@zero.com'
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'zero2025'

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization') ?? ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  const user = token ? verifyAdminToken(token) : null

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
  return NextResponse.json({ authenticated: true, user })
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json()
    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '')

    if (!cleanEmail || !cleanPassword) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    // 1. Check configured admin credentials (works offline & online)
    if (
      cleanEmail === DEFAULT_ADMIN_EMAIL.toLowerCase() &&
      cleanPassword === DEFAULT_ADMIN_PASSWORD
    ) {
      const token = signAdminToken(cleanEmail, 'admin')
      return NextResponse.json({
        token,
        user: { id: `admin:${cleanEmail}`, email: cleanEmail, role: 'admin' },
      })
    }

    // 2. Fallback: Try Supabase Auth if configured and reachable
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const { data, error } = await supabaseServer.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        })
        if (!error && data.user) {
          const role = data.user.user_metadata?.role ?? data.user.app_metadata?.role
          if (role === 'staff' || role === 'admin') {
            const token = signAdminToken(data.user.email || cleanEmail, role)
            return NextResponse.json({
              token,
              user: { id: data.user.id, email: data.user.email, role },
            })
          }
          return NextResponse.json(
            { error: 'This account does not have admin/staff permissions.' },
            { status: 403 }
          )
        }
      } catch {
        // Supabase unreachable — fall through to invalid credentials
      }
    }

    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }
}
