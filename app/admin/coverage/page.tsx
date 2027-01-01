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
  getAdminToken,
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'
import {
  COVERAGE_CATEGORIES,
  type CoverageItem,
  type CoverageSetting,
  type CoverageStatus,
} from '../../lib/coverageTypes'

interface ServiceBooking {
  id: string
  name: string
  service: string
  package_option?: string
  preferred_date?: string
  details?: string
}

const emptyForm = {
  title: '',
  category: COVERAGE_CATEGORIES[0],
  status: 'captured' as CoverageStatus,
  setting: 'Outdoor' as CoverageSetting,
  location: 'Freetown, Sierra Leone',
  event_date: '',
  client_name: '',
  summary: '',
  image_url: '',
  video_url: '',
  featured: false,
  published: true,
}

export default function AdminCoveragePage() {
  const [items, setItems] = useState<CoverageItem[]>([])
  const [bookings, setBookings] = useState<ServiceBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [cRes, bRes] = await Promise.all([
        adminFetch<{ data: CoverageItem[] }>('/api/coverage'),
        adminFetch<{ data: ServiceBooking[] }>('/api/bookings').catch(() => ({ data: [] })),
      ])
      setItems(Array.isArray(cRes.data) ? cRes.data : [])
      setBookings(Array.isArray(bRes.data) ? bRes.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load coverage posts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleImageUpload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const token = getAdminToken()
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      })
      const json = await res.json()
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Upload failed')
      }
      setForm(f => ({ ...f, image_url: json.url }))
    } catch (err: any) {
      setError(err.message || 'Failed to upload image.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setStatusMsg('')
    setError('')
    try {
      if (editingId) {
        await adminFetch(`/api/coverage/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
        setStatusMsg('Coverage post updated!')
      } else {
        await adminFetch('/api/coverage', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        setStatusMsg('Posted to /coverage!')
      }
      setEditingId(null)
      setForm(emptyForm)
      await loadAll()
    } catch (err: any) {
      setError(err.message || 'Failed to save coverage post.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item: CoverageItem) => {
    setEditingId(item.id)
    setForm({
      title: item.title,
      category: item.category || COVERAGE_CATEGORIES[0],
      status: item.status || 'captured',
      setting: item.setting || 'Outdoor',
      location: item.location || '',
      event_date: item.event_date || '',
      client_name: item.client_name || '',
      summary: item.summary || '',
      image_url: item.image_url || '',
      video_url: item.video_url || '',
      featured: Boolean(item.featured),
      published: item.published !== false,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coverage post?')) return
    try {
      await adminFetch(`/api/coverage/${id}`, { method: 'DELETE' })
      await loadAll()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const prefillFromBooking = (b: ServiceBooking) => {
    setEditingId(null)
    setForm({
      ...emptyForm,
      title: `${b.service} — ${b.name}`,
      category: 'Booked Show',
      status: 'booked',
      event_date: b.preferred_date || '',
      client_name: b.name,
      summary: b.details || `Zero Entertainment officially booked for ${b.service}${b.package_option ? ` (${b.package_option})` : ''}.`,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Coverage &amp; Booked Events</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Post captured indoor/outdoor event coverage, promotions, and officially booked appearances to /coverage.
          </p>
        </div>
        <Link href="/coverage" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View /coverage ↗
        </Link>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? 'Edit Coverage Post' : 'Post New Coverage / Booked Event'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm(emptyForm)
              }}
              style={btnSecondary}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Title / Event Name *</label>
            <input
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Freetown Music Night Coverage"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as CoverageStatus }))}
              style={inputStyle}
            >
              <option value="captured">📸 Captured (Already Covered)</option>
              <option value="booked">📅 Booked / Upcoming Event</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Setting</label>
            <select
              value={form.setting}
              onChange={e => setForm(f => ({ ...f, setting: e.target.value as CoverageSetting }))}
              style={inputStyle}
            >
              <option value="Outdoor">Outdoor</option>
              <option value="Indoor">Indoor</option>
              <option value="Hybrid">Indoor &amp; Outdoor</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              style={inputStyle}
            >
              {COVERAGE_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Location</label>
            <input
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="Freetown, Sierra Leone"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Event Date</label>
            <input
              type="date"
              value={form.event_date}
              onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Client / Organizer</label>
            <input
              value={form.client_name}
              onChange={e => setForm(f => ({ ...f, client_name: e.target.value }))}
              placeholder="Artist, Brand, or Host"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Video / YouTube Recap URL (optional)</label>
            <input
              type="url"
              value={form.video_url}
              onChange={e => setForm(f => ({ ...f, video_url: e.target.value }))}
              placeholder="https://youtube.com/..."
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Highlights / Description *</label>
          <textarea
            required
            rows={3}
            value={form.summary}
            onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
            placeholder="Describe what was captured or details of the booked event..."
            style={inputStyle}
          />
        </div>

        {/* Photo Upload or URL */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {form.image_url && (
            <img
              src={form.image_url}
              alt="Coverage preview"
              style={{
                width: 84,
                height: 56,
                borderRadius: 10,
                objectFit: 'cover',
                border: `1px solid ${ADMIN_THEME.border}`,
              }}
            />
          )}
          <label
            style={{
              ...btnSecondary,
              display: 'inline-flex',
              alignItems: 'center',
              cursor: uploading ? 'wait' : 'pointer',
            }}
          >
            <span>{uploading ? 'Uploading...' : form.image_url ? 'Change Photo' : 'Upload Captured Photo'}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={e => handleImageUpload(e.target.files?.[0])}
              style={{ display: 'none' }}
            />
          </label>
          <input
            value={form.image_url}
            onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
            placeholder="Or paste photo URL (https://...)"
            style={{ ...inputStyle, flex: 1, minWidth: 220 }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm(f => ({ ...f, published: e.target.checked }))}
            />
            Published on /coverage
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
            />
            Featured Spotlight
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? 'Update Coverage' : 'Publish to Coverage'}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      {/* Quick Import from Recent Bookings */}
      {bookings.length > 0 && (
        <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
          <h2 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
            📅 Quick-Post from Recent Bookings ({bookings.length})
          </h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {bookings.slice(0, 5).map(b => (
              <div
                key={b.id}
                style={{
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#061020',
                  border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontSize: 13 }}>
                  <strong>{b.name}</strong> — {b.service} {b.preferred_date ? `(${b.preferred_date})` : ''}
                </div>
                <button type="button" onClick={() => prefillFromBooking(b)} style={btnSecondary}>
                  Post to Coverage →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Existing Coverage List */}
      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>All Coverage Posts ({items.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No coverage posts yet.</div>
        ) : (
          items.map(item => (
            <div
              key={item.id}
              style={{
                padding: 14,
                borderRadius: 12,
                background: '#061020',
                border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    style={{ width: 64, height: 44, borderRadius: 8, objectFit: 'cover' }}
                  />
                )}
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                    {item.status === 'booked' ? '📅 Booked' : '📸 Captured'} • {item.setting} • {item.category} • {item.location}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => handleEdit(item)} style={btnSecondary}>
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(item.id)} style={btnDanger}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
