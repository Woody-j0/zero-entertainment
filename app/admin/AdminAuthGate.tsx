'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BrandLogo from '../components/BrandLogo'
import {
  ADMIN_THEME,
  AdminUser,
  btnPrimary,
  clearAdminSession,
  getAdminToken,
  getStoredAdminUser,
  inputStyle,
  labelStyle,
  setAdminToken,
  setStoredAdminUser,
} from './_lib/adminClient'

const NAV_ITEMS = [
  { label: 'Command Center', href: '/admin', icon: '⚡' },
  { label: 'Trending', href: '/admin/trending', icon: '🔥' },
  { label: 'Articles & News', href: '/admin/articles', icon: '📰' },
  { label: 'Music & Songs', href: '/admin/music', icon: '🎵' },
  { label: 'Music Submissions', href: '/admin/submissions', icon: '🎧' },
  { label: 'Videos', href: '/admin/videos', icon: '🎬' },
  { label: 'Coverage', href: '/admin/coverage', icon: '📸' },
  { label: 'Social Hub', href: '/admin/social-hub', icon: '📱' },
  { label: 'Sports', href: '/admin/sports', icon: '⚽' },
  { label: 'Events', href: '/admin/events', icon: '🎟️' },
  { label: 'Fashion', href: '/admin/fashion', icon: '👗' },
  { label: 'Artists', href: '/admin/artists', icon: '🎤' },
  { label: 'Top Rankings', href: '/admin/rankings', icon: '🏆' },
  { label: 'Services & Bookings', href: '/admin/services', icon: '📅' },
  { label: 'About Page', href: '/admin/about', icon: 'ℹ️' },
  { label: 'Contact Us', href: '/admin/contact', icon: '✉️' },
  { label: 'All Pages', href: '/admin/pages', icon: '📄' },
  { label: 'Website Control', href: '/admin/settings', icon: '🎛️' },
]

export default function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [checking, setChecking] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Login form state
  const [email, setEmail] = useState('admin@zero.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState('')

  useEffect(() => {
    let cancelled = false

    const verify = async () => {
      const token = getAdminToken()
      if (!token) {
        if (!cancelled) setChecking(false)
        return
      }

      try {
        const res = await fetch('/api/admin/auth', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const json = await res.json()
          if (!cancelled && json.authenticated) {
            setUser(json.user || getStoredAdminUser())
            setChecking(false)
            return
          }
        }
      } catch {
        // Network error
      }

      clearAdminSession()
      if (!cancelled) {
        setUser(null)
        setChecking(false)
      }
    }

    verify()
    return () => {
      cancelled = true
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setLoginError('')

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const rawText = await res.text()
      let json: any = {}
      try {
        json = rawText ? JSON.parse(rawText) : {}
      } catch {
        setLoginError(`Authentication error (HTTP ${res.status}). Make sure the dev server is running and try again.`)
        return
      }

      if (!res.ok || !json.token) {
        setLoginError(json.error || `Invalid credentials (HTTP ${res.status}).`)
        return
      }

      setAdminToken(json.token)
      setStoredAdminUser(json.user)
      setUser(json.user)
      setPassword('')
    } catch (err: any) {
      setLoginError(
        err?.message
          ? `Unable to reach authentication server (${err.message}). Make sure npm run dev is running.`
          : 'Unable to reach authentication server. Make sure npm run dev is running.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogout = () => {
    clearAdminSession()
    setUser(null)
  }

  if (checking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: ADMIN_THEME.bg,
          color: ADMIN_THEME.text,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, letterSpacing: 3, color: ADMIN_THEME.primary, fontWeight: 700, marginBottom: 8 }}>
            ZERO ENTERTAINMENT
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>Loading Admin Command Center...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background:
            'radial-gradient(circle at top, rgba(26,111,255,0.18), transparent 55%), #040a14',
          padding: 20,
          color: ADMIN_THEME.text,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 430,
            background: ADMIN_THEME.surface,
            border: `1px solid ${ADMIN_THEME.border}`,
            borderRadius: 20,
            padding: 32,
            boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14 }}>
            <BrandLogo size={52} alt="Zero Entertainment Logo" />
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: ADMIN_THEME.primary }}>
                ZERO ENTERTAINMENT
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 800, margin: '4px 0 4px' }}>Admin Login</h1>
              <p style={{ fontSize: 13, color: ADMIN_THEME.textMuted, margin: 0 }}>
                Sign in to control the entire website.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={labelStyle}>Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@zero.com"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ ...inputStyle, paddingRight: 64 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#88a2c4',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                style={{
                  background: 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.35)',
                  color: '#fca5a5',
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 13,
                }}
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                ...btnPrimary,
                width: '100%',
                padding: '12px 18px',
                fontSize: 14,
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: `1px solid ${ADMIN_THEME.borderSubtle}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              color: ADMIN_THEME.textMuted,
            }}
          >
            <span>Default: admin@zero.com / zero2025</span>
            <Link href="/" style={{ color: '#8ab4ff', textDecoration: 'none', fontWeight: 600 }}>
              ← Back to Site
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: ADMIN_THEME.bg, color: ADMIN_THEME.text }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 256,
          flexShrink: 0,
          background: '#060f1f',
          borderRight: `1px solid ${ADMIN_THEME.border}`,
          padding: '22px 14px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
        <div>
          <Link
            href="/admin"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0 10px 20px',
            }}
          >
            <BrandLogo size={38} alt="Zero Entertainment Logo" />
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2.2, color: ADMIN_THEME.primary }}>
                ZERO ENTERTAINMENT
              </div>
              <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', marginTop: 2 }}>
                Admin Control
              </div>
            </div>
          </Link>

          <nav style={{ display: 'grid', gap: 4 }}>
            {NAV_ITEMS.map(item => {
              const active =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    textDecoration: 'none',
                    fontSize: 13.5,
                    fontWeight: active ? 700 : 500,
                    color: active ? '#fff' : '#9bb4d4',
                    background: active ? 'rgba(26,111,255,0.2)' : 'transparent',
                    border: active ? `1px solid ${ADMIN_THEME.border}` : '1px solid transparent',
                  }}
                >
                  <span style={{ fontSize: 15 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div style={{ borderTop: `1px solid ${ADMIN_THEME.borderSubtle}`, paddingTop: 14, display: 'grid', gap: 10 }}>
          <div style={{ padding: '0 8px' }}>
            <div style={{ fontSize: 11, color: ADMIN_THEME.textMuted }}>Signed in as</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', wordBreak: 'break-all' }}>
              {user.email || 'admin@zero.com'}
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            style={{
              display: 'block',
              textAlign: 'center',
              padding: '9px 12px',
              borderRadius: 10,
              border: `1px solid ${ADMIN_THEME.border}`,
              color: '#9ec0ff',
              textDecoration: 'none',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            View Live Website ↗
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              border: '1px solid rgba(239,68,68,0.35)',
              background: 'rgba(239,68,68,0.12)',
              color: '#fca5a5',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            height: 60,
            borderBottom: `1px solid ${ADMIN_THEME.borderSubtle}`,
            background: 'rgba(6,15,31,0.85)',
            backdropFilter: 'blur(12px)',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 20,
          }}
        >
          <div style={{ fontSize: 13, color: ADMIN_THEME.textMuted, fontWeight: 600 }}>
            {NAV_ITEMS.find(i => (i.href === '/admin' ? pathname === '/admin' : pathname?.startsWith(i.href)))
              ?.label || 'Admin Dashboard'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link
              href="/admin/articles"
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                background: 'rgba(26,111,255,0.18)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              + Post Article
            </Link>
            <Link
              href="/admin/music"
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.06)',
                color: '#cfe0ff',
                fontSize: 12,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              + Post Song
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(o => !o)}
              style={{
                display: 'none',
                padding: '6px 10px',
                borderRadius: 8,
                border: `1px solid ${ADMIN_THEME.border}`,
                background: 'transparent',
                color: '#fff',
                fontSize: 12,
              }}
            >
              Menu
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div style={{ padding: 12, background: '#060f1f', borderBottom: `1px solid ${ADMIN_THEME.border}` }}>
            {NAV_ITEMS.map(item => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'block', padding: '8px 12px', color: '#fff', textDecoration: 'none', fontSize: 13 }}
              >
                {item.icon} {item.label}
              </Link>
            ))}
          </div>
        )}

        <main style={{ padding: 28, maxWidth: 1320, width: '100%', margin: '0 auto' }}>{children}</main>
      </div>
    </div>
  )
}
