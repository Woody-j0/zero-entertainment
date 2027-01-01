'use client'

import type React from 'react'

export interface AdminUser {
  id: string
  email: string | null
  role: string | null
}

const TOKEN_KEY = 'zero_admin_token'
const USER_KEY = 'zero_admin_user'

export function getAdminToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setAdminToken(token: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearAdminSession() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
}

export function getStoredAdminUser(): AdminUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AdminUser) : null
  } catch {
    return null
  }
}

export function setStoredAdminUser(user: AdminUser) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export async function adminFetch<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken()
  const headers = new Headers(options.headers || {})

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(url, {
    ...options,
    headers,
  })

  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})`)
  }
  return json as T
}

export const ADMIN_THEME = {
  bg: '#040a14',
  surface: '#0a1526',
  surfaceAlt: '#0f1d33',
  border: 'rgba(26, 111, 255, 0.22)',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  primary: '#1a6fff',
  primaryHover: '#3885ff',
  text: '#f0f5ff',
  textMuted: '#88a2c4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
}

export const cardStyle: React.CSSProperties = {
  background: ADMIN_THEME.surface,
  border: `1px solid ${ADMIN_THEME.border}`,
  borderRadius: 16,
  padding: 20,
}

export const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 13px',
  borderRadius: 10,
  border: `1px solid ${ADMIN_THEME.border}`,
  background: '#050d1a',
  color: '#fff',
  fontSize: 13.5,
  outline: 'none',
}

export const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: 0.6,
  textTransform: 'uppercase',
  color: '#9bb4d4',
  marginBottom: 6,
}

export const btnPrimary: React.CSSProperties = {
  padding: '10px 18px',
  borderRadius: 10,
  border: 'none',
  background: 'linear-gradient(135deg, #1a6fff, #0047cc)',
  color: '#fff',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
}

export const btnSecondary: React.CSSProperties = {
  padding: '9px 15px',
  borderRadius: 10,
  border: `1px solid ${ADMIN_THEME.border}`,
  background: 'rgba(26, 111, 255, 0.1)',
  color: '#b8d2f8',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
}

export const btnDanger: React.CSSProperties = {
  padding: '8px 13px',
  borderRadius: 9,
  border: '1px solid rgba(239, 68, 68, 0.35)',
  background: 'rgba(239, 68, 68, 0.12)',
  color: '#fca5a5',
  fontSize: 12.5,
  fontWeight: 600,
  cursor: 'pointer',
}
