'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ADMIN_THEME,
  adminFetch,
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardStyle,
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'
import type { ServiceItem } from '../../lib/servicesTypes'

interface Booking {
  id: string
  name: string
  email?: string
  phone: string
  service: string
  package_option?: string
  estimated_fee?: string
  preferred_date?: string
  details?: string
  status: string
  created_at?: string
}

const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export default function AdminServicesBookingsPage() {
  const [tab, setTab] = useState<'pricing' | 'bookings'>('pricing')
  const [services, setServices] = useState<ServiceItem[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [sRes, bRes] = await Promise.all([
        adminFetch<{ data: ServiceItem[] }>('/api/services'),
        adminFetch<{ data: Booking[] }>('/api/bookings'),
      ])
      setServices(Array.isArray(sRes.data) ? sRes.data : [])
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load services data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const updateServiceField = (idx: number, field: keyof ServiceItem, value: any) => {
    setServices(prev => prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s)))
  }

  const updatePackageField = (
    svcIdx: number,
    pkgIdx: number,
    field: 'label' | 'price',
    value: string
  ) => {
    setServices(prev =>
      prev.map((s, i) => {
        if (i !== svcIdx) return s
        const nextPkgs = s.packages.map((p, j) => (j === pkgIdx ? { ...p, [field]: value } : p))
        return { ...s, packages: nextPkgs }
      })
    )
  }

  const addPackage = (svcIdx: number) => {
    setServices(prev =>
      prev.map((s, i) =>
        i === svcIdx
          ? { ...s, packages: [...s.packages, { label: 'New Option', price: 'Le 0.00' }] }
          : s
      )
    )
  }

  const removePackage = (svcIdx: number, pkgIdx: number) => {
    setServices(prev =>
      prev.map((s, i) =>
        i === svcIdx
          ? { ...s, packages: s.packages.filter((_, j) => j !== pkgIdx) }
          : s
      )
    )
  }

  const addService = () => {
    const newSvc: ServiceItem = {
      id: `service-${Date.now()}`,
      icon: '⚡',
      title: 'New Service',
      summary: 'Describe what this service includes.',
      packages: [{ label: 'Standard Package', price: 'Le 100.00' }],
    }
    setServices(prev => [...prev, newSvc])
  }

  const removeService = (svcIdx: number) => {
    if (!confirm('Remove this service from /services?')) return
    setServices(prev => prev.filter((_, i) => i !== svcIdx))
  }

  const handleSaveCatalog = async () => {
    setSaving(true)
    setStatusMsg('')
    setError('')
    try {
      const res = await adminFetch<{ data: ServiceItem[] }>('/api/services', {
        method: 'PUT',
        body: JSON.stringify({ services }),
      })
      setServices(res.data)
      setStatusMsg('Services & pricing updated live on /services!')
    } catch (err: any) {
      setError(err.message || 'Failed to save services.')
    } finally {
      setSaving(false)
    }
  }

  const updateBookingStatus = async (id: string, status: string) => {
    try {
      await adminFetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      await loadAll()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const deleteBooking = async (id: string) => {
    if (!confirm('Delete this booking request?')) return
    try {
      await adminFetch(`/api/bookings/${id}`, { method: 'DELETE' })
      await loadAll()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Services, Pricing &amp; Bookings</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Edit service packages &amp; prices shown on /services and manage client booking requests.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setTab('pricing')}
            style={{
              ...btnSecondary,
              background: tab === 'pricing' ? ADMIN_THEME.primary : 'rgba(255,255,255,0.06)',
              color: tab === 'pricing' ? '#fff' : '#9bb4d4',
            }}
          >
            Services &amp; Pricing ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookings')}
            style={{
              ...btnSecondary,
              background: tab === 'bookings' ? ADMIN_THEME.primary : 'rgba(255,255,255,0.06)',
              color: tab === 'bookings' ? '#fff' : '#9bb4d4',
            }}
          >
            Booking Requests ({bookings.length})
          </button>
          <Link href="/services" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View /services ↗
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.35)',
            color: '#6ee7b7',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}
      {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}

      {tab === 'pricing' ? (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" onClick={addService} style={btnSecondary}>
              + Add New Service
            </button>
            <button type="button" onClick={handleSaveCatalog} disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : 'Save All Services & Prices'}
            </button>
          </div>

          {loading ? (
            <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading services...</div>
          ) : (
            services.map((svc, svcIdx) => (
              <div key={svc.id} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ fontSize: 16, fontWeight: 800 }}>
                    {svc.icon} {svc.title}
                  </div>
                  <button type="button" onClick={() => removeService(svcIdx)} style={btnDanger}>
                    Remove Service
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Icon</label>
                    <input
                      value={svc.icon}
                      onChange={e => updateServiceField(svcIdx, 'icon', e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Service Title</label>
                    <input
                      value={svc.title}
                      onChange={e => updateServiceField(svcIdx, 'title', e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Optional Note</label>
                    <input
                      value={svc.note || ''}
                      onChange={e => updateServiceField(svcIdx, 'note', e.target.value)}
                      placeholder="e.g. Final pricing negotiable..."
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Description / Summary</label>
                  <textarea
                    rows={2}
                    value={svc.summary}
                    onChange={e => updateServiceField(svcIdx, 'summary', e.target.value)}
                    style={inputStyle}
                  />
                </div>

                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: '#061020',
                    border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                    display: 'grid',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#9ec0ff' }}>
                      Packages &amp; Prices
                    </span>
                    <button type="button" onClick={() => addPackage(svcIdx)} style={btnSecondary}>
                      + Add Package
                    </button>
                  </div>

                  {svc.packages.map((pkg, pkgIdx) => (
                    <div
                      key={pkgIdx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 180px auto',
                        gap: 10,
                        alignItems: 'center',
                      }}
                    >
                      <input
                        value={pkg.label}
                        onChange={e => updatePackageField(svcIdx, pkgIdx, 'label', e.target.value)}
                        placeholder="Package name (e.g. Studio Session)"
                        style={inputStyle}
                      />
                      <input
                        value={pkg.price}
                        onChange={e => updatePackageField(svcIdx, pkgIdx, 'price', e.target.value)}
                        placeholder="e.g. Le 40.00"
                        style={inputStyle}
                      />
                      <button
                        type="button"
                        onClick={() => removePackage(svcIdx, pkgIdx)}
                        style={btnDanger}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            Booking Requests ({bookings.length})
          </h2>
          {loading ? (
            <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>
              No service bookings yet. Clients can book from /services.
            </div>
          ) : (
            bookings.map(b => (
              <div
                key={b.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: '#061020',
                  border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div style={{ minWidth: 240, flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {b.name} • <span style={{ color: '#8ab4ff' }}>{b.id}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: '#cfe0ff', marginTop: 3 }}>
                    <strong>{b.service}</strong>
                    {b.package_option ? ` — ${b.package_option}` : ''}
                    {b.estimated_fee ? ` (${b.estimated_fee})` : ''}
                  </div>
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted, marginTop: 3 }}>
                    Phone: {b.phone} {b.email ? `• ${b.email}` : ''} {b.preferred_date ? `• Date: ${b.preferred_date}` : ''}
                  </div>
                  {b.details && (
                    <div style={{ fontSize: 12, color: '#8ea8c8', marginTop: 5 }}>{b.details}</div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select
                    value={b.status || 'pending'}
                    onChange={e => updateBookingStatus(b.id, e.target.value)}
                    style={{ ...inputStyle, width: 140, textTransform: 'capitalize' }}
                  >
                    {BOOKING_STATUSES.map(s => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => deleteBooking(b.id)} style={btnDanger}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
