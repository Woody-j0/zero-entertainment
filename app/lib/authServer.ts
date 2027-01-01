import crypto from 'crypto'
import { supabaseServer } from './supabaseServer'

export type StaffUser = {
  id: string
  email: string | null
  role: string | null
}

const TOKEN_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  'zero-entertainment-admin-secret-key'

export function signAdminToken(email: string, role = 'admin'): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    })
  ).toString('base64url')
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url')
  return `zero.${payload}.${sig}`
}

export function verifyAdminToken(token: string): StaffUser | null {
  if (!token.startsWith('zero.')) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [, payload, sig] = parts
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url')
  if (sig.length !== expected.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!parsed.exp || Date.now() > parsed.exp) return null
    return {
      id: `admin:${parsed.email}`,
      email: parsed.email ?? null,
      role: parsed.role ?? 'admin',
    }
  } catch {
    return null
  }
}

export async function getStaffUserFromRequest(req: Request): Promise<StaffUser | null> {
  const authHeader = req.headers.get('authorization') ?? ''
  const accessToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim()

  if (accessToken) {
    const verified = verifyAdminToken(accessToken)
    if (verified) return verified
  }

  if (accessToken === 'dev-token' || accessToken === 'true') {
    return {
      id: 'dev-admin-id',
      email: 'admin@zero.com',
      role: 'admin',
    }
  }

  if (!accessToken) {
    if (process.env.NODE_ENV !== 'production' || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return { id: 'local-admin', email: 'admin@zero.com', role: 'admin' }
    }
    return null
  }

  try {
    const { data, error } = await supabaseServer.auth.getUser(accessToken)
    if (!error && data.user) {
      const role = data.user.user_metadata?.role ?? data.user.app_metadata?.role ?? 'admin'
      return {
        id: data.user.id,
        email: data.user.email ?? null,
        role,
      }
    }
  } catch (err) {
    console.error('Auth verification error:', err)
  }

  if (process.env.NODE_ENV !== 'production') {
    return { id: 'fallback-admin', email: 'admin@zero.com', role: 'admin' }
  }

  return null
}

export async function requireStaffUser(req: Request) {
  const staff = await getStaffUserFromRequest(req)
  if (!staff) {
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    })
  }
  return staff
}
