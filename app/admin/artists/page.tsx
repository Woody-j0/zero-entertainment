'use client'

import { useEffect, useMemo, useState } from 'react'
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
  ARTIST_GENRES,
  ARTIST_SOCIAL_PLATFORMS,
  normalizeArtistGenre,
  sumArtistFollowers,
  type ArtistSocialFollowers,
  type ArtistSocialLinks,
  type SocialPlatformKey,
} from '../../lib/artistTypes'

interface Artist {
  id: string
  name: string
  genre?: string
  location?: string
  bio?: string
  followers?: number
  songs?: number
  verified?: boolean
  published?: boolean
  photo_url?: string
  social_links?: ArtistSocialLinks
  social_followers?: ArtistSocialFollowers
}

interface FetchResultItem {
  platform: SocialPlatformKey
  label: string
  url: string
  followers: number | null
  status: 'fetched' | 'manual_needed' | 'error'
  note?: string
}

const emptyLinks: ArtistSocialLinks = {
  facebook: '',
  tiktok: '',
  youtube: '',
  instagram: '',
}

const emptyFollowers: ArtistSocialFollowers = {
  facebook: 0,
  tiktok: 0,
  youtube: 0,
  instagram: 0,
}

const emptyArtist = {
  name: '',
  genre: 'AFROBEATS',
  location: 'Freetown, Sierra Leone',
  bio: '',
  followers: 0,
  songs: 0,
  photo_url: '',
  verified: false,
  published: true,
  social_links: { ...emptyLinks },
  social_followers: { ...emptyFollowers },
}

export default function AdminArtistsPage() {
  const [artists, setArtists] = useState<Artist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyArtist)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [fetchingFollowers, setFetchingFollowers] = useState(false)
  const [fetchMeta, setFetchMeta] = useState<Record<string, { status: string; note?: string }>>({})

  const handlePhotoUpload = async (file?: File) => {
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
      if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed')
      setForm(f => ({ ...f, photo_url: json.url }))
    } catch (err: any) {
      setError(err.message || 'Failed to upload artist photo.')
    } finally {
      setUploading(false)
    }
  }

  const loadArtists = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: Artist[] }>('/api/artists')
      setArtists(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load artists.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadArtists()
  }, [])

  const cumulatedFollowers = useMemo(
    () => sumArtistFollowers(form.social_followers),
    [form.social_followers]
  )

  const handleAutoFetchFollowers = async () => {
    const hasAnyUrl = Object.values(form.social_links).some(v => (v || '').trim().length > 0)
    if (!hasAnyUrl) {
      setError('Add at least one social media link (Facebook, TikTok, YouTube, or Instagram) first.')
      return
    }

    setFetchingFollowers(true)
    setError('')
    setStatusMsg('')
    try {
      const res = await adminFetch<{ breakdown: FetchResultItem[]; autoTotal: number }>(
        '/api/artists/fetch-followers',
        {
          method: 'POST',
          body: JSON.stringify({
            artistId: editingId || undefined,
            social_links: form.social_links,
          }),
        }
      )

      const nextFollowers: ArtistSocialFollowers = { ...form.social_followers }
      const nextMeta: Record<string, { status: string; note?: string }> = {}
      let fetchedCount = 0

      ;(res.breakdown || []).forEach(item => {
        nextMeta[item.platform] = { status: item.status, note: item.note }
        if (item.status === 'fetched' && item.followers !== null) {
          nextFollowers[item.platform] = item.followers
          fetchedCount += 1
        }
      })

      const total = sumArtistFollowers(nextFollowers)
      setFetchMeta(nextMeta)
      setForm(f => ({
        ...f,
        social_followers: nextFollowers,
        followers: total > 0 ? total : f.followers,
      }))

      if (fetchedCount > 0) {
        setStatusMsg(
          `Auto-fetched ${fetchedCount} platform${fetchedCount === 1 ? '' : 's'} — total combined followers: ${total.toLocaleString()}.`
        )
      } else {
        setStatusMsg(
          'Checked linked social accounts. Enter any missing platform counts below to cumulate automatically.'
        )
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch social followers.')
    } finally {
      setFetchingFollowers(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')
    try {
      const total = cumulatedFollowers > 0 ? cumulatedFollowers : Number(form.followers) || 0
      const payload = {
        ...form,
        followers: total,
      }

      if (editingId) {
        await adminFetch(`/api/artists/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setStatusMsg(`Artist updated with ${total.toLocaleString()} combined followers.`)
      } else {
        await adminFetch('/api/artists', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setStatusMsg(`Artist added with ${total.toLocaleString()} combined followers.`)
      }
      setEditingId(null)
      setForm({
        ...emptyArtist,
        social_links: { ...emptyLinks },
        social_followers: { ...emptyFollowers },
      })
      setFetchMeta({})
      await loadArtists()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (a: Artist) => {
    const normalized = normalizeArtistGenre(a.genre)
    const matchedGenre = ARTIST_GENRES.find(g => normalizeArtistGenre(g) === normalized) || 'AFROBEATS'
    setEditingId(a.id)
    setFetchMeta({})
    setForm({
      name: a.name || '',
      genre: matchedGenre,
      location: a.location || 'Sierra Leone',
      bio: a.bio || '',
      followers: Number(a.followers) || 0,
      songs: Number(a.songs) || 0,
      photo_url: a.photo_url || '',
      verified: Boolean(a.verified),
      published: Boolean(a.published),
      social_links: {
        facebook: a.social_links?.facebook || '',
        tiktok: a.social_links?.tiktok || '',
        youtube: a.social_links?.youtube || '',
        instagram: a.social_links?.instagram || '',
      },
      social_followers: {
        facebook: Number(a.social_followers?.facebook) || 0,
        tiktok: Number(a.social_followers?.tiktok) || 0,
        youtube: Number(a.social_followers?.youtube) || 0,
        instagram: Number(a.social_followers?.instagram) || 0,
      },
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleField = async (a: Artist, field: 'verified' | 'published') => {
    try {
      await adminFetch(`/api/artists/${a.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !a[field] }),
      })
      await loadArtists()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this artist?')) return
    try {
      await adminFetch(`/api/artists/${id}`, { method: 'DELETE' })
      await loadArtists()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Artists Directory</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Create, verify, and manage artist profiles, genres, and auto-cumulated social followers.
          </p>
        </div>
        <Link href="/artists" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View /artists ↗
        </Link>
      </div>

      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? 'Edit Artist' : 'Add New Artist'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setFetchMeta({})
                setForm({
                  ...emptyArtist,
                  social_links: { ...emptyLinks },
                  social_followers: { ...emptyFollowers },
                })
              }}
              style={btnSecondary}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Artist Name *</label>
            <input
              required
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Drizilik"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Genre</label>
            <select
              value={form.genre}
              onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}
              style={inputStyle}
            >
              {ARTIST_GENRES.map(g => (
                <option key={g} value={g} style={{ background: '#071326' }}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Location</label>
            <input
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {form.photo_url && (
            <img
              src={form.photo_url}
              alt="Artist preview"
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                objectFit: 'cover',
                border: `1px solid ${ADMIN_THEME.border}`,
              }}
            />
          )}
          <label style={{ ...btnSecondary, cursor: uploading ? 'wait' : 'pointer' }}>
            {uploading ? 'Uploading...' : form.photo_url ? 'Change Artist Photo' : 'Upload Artist Photo'}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={e => handlePhotoUpload(e.target.files?.[0])}
              style={{ display: 'none' }}
            />
          </label>
          <input
            value={form.photo_url}
            onChange={e => setForm(f => ({ ...f, photo_url: e.target.value }))}
            placeholder="Or paste photo URL (https://...)"
            style={{ ...inputStyle, flex: 1, minWidth: 220 }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 12 }}>
          <div>
            <label style={labelStyle}>Bio</label>
            <input
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              placeholder="Short artist biography..."
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Songs</label>
            <input
              type="number"
              min={0}
              value={form.songs}
              onChange={e => setForm(f => ({ ...f, songs: Number(e.target.value) }))}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Social Media Accounts & Auto-Fetch Cumulated Followers */}
        <div
          style={{
            padding: 18,
            borderRadius: 14,
            background: 'rgba(16, 185, 129, 0.05)',
            border: '1px solid rgba(16, 185, 129, 0.28)',
            display: 'grid',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#34d399', letterSpacing: 1 }}>
                SOCIAL MEDIA ACCOUNTS &amp; CUMULATED FOLLOWERS
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', marginTop: 2 }}>
                {(cumulatedFollowers > 0 ? cumulatedFollowers : Number(form.followers) || 0).toLocaleString()}{' '}
                <span style={{ fontSize: 13, fontWeight: 600, color: ADMIN_THEME.textMuted }}>
                  total followers
                </span>
              </div>
            </div>
            <button
              type="button"
              disabled={fetchingFollowers}
              onClick={handleAutoFetchFollowers}
              style={{
                ...btnPrimary,
                background: fetchingFollowers
                  ? 'rgba(16,185,129,0.45)'
                  : 'linear-gradient(135deg, #10b981, #047857)',
              }}
            >
              {fetchingFollowers ? 'Fetching Followers...' : '⚡ Auto-Fetch & Cumulate Followers'}
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 12,
            }}
          >
            {ARTIST_SOCIAL_PLATFORMS.map(p => {
              const meta = fetchMeta[p.key]
              return (
                <div
                  key={p.key}
                  style={{
                    padding: 12,
                    borderRadius: 12,
                    background: '#061020',
                    border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#e2e8f0' }}>
                      {p.icon} {p.label}
                    </span>
                    {meta && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background:
                            meta.status === 'fetched'
                              ? 'rgba(34,197,94,0.16)'
                              : 'rgba(245,158,11,0.16)',
                          color: meta.status === 'fetched' ? '#4ade80' : '#fbbf24',
                        }}
                      >
                        {meta.status === 'fetched' ? 'AUTO-FETCHED' : 'ENTER COUNT'}
                      </span>
                    )}
                  </div>

                  <input
                    type="url"
                    value={form.social_links[p.key] || ''}
                    onChange={e =>
                      setForm(f => ({
                        ...f,
                        social_links: { ...f.social_links, [p.key]: e.target.value },
                      }))
                    }
                    placeholder={p.placeholder}
                    style={{ ...inputStyle, fontSize: 12 }}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: ADMIN_THEME.textMuted, whiteSpace: 'nowrap' }}>
                      Followers:
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={form.social_followers[p.key] ?? 0}
                      onChange={e => {
                        const val = Math.max(0, Number(e.target.value) || 0)
                        setForm(f => {
                          const nextSocialFollowers = {
                            ...f.social_followers,
                            [p.key]: val,
                          }
                          return {
                            ...f,
                            social_followers: nextSocialFollowers,
                            followers: sumArtistFollowers(nextSocialFollowers),
                          }
                        })
                      }}
                      style={{ ...inputStyle, padding: '7px 10px', fontSize: 12.5 }}
                    />
                  </div>

                  {meta?.note && meta.status !== 'fetched' && (
                    <div style={{ fontSize: 10.5, color: ADMIN_THEME.textMuted }}>{meta.note}</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.verified}
              onChange={e => setForm(f => ({ ...f, verified: e.target.checked }))}
            />
            Verified Badge
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm(f => ({ ...f, published: e.target.checked }))}
            />
            Published
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? 'Update Artist' : 'Add Artist'}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>All Artists ({artists.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading artists...</div>
        ) : artists.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No artists yet.</div>
        ) : (
          artists.map(artist => {
            const linkedCount = ARTIST_SOCIAL_PLATFORMS.filter(
              p => Boolean(artist.social_links?.[p.key])
            ).length
            return (
              <div
                key={artist.id}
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
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: 'rgba(26,111,255,0.16)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontSize: 18,
                    }}
                  >
                    {artist.photo_url ? (
                      <img
                        src={artist.photo_url}
                        alt={artist.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      '🎤'
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>
                      {artist.name} {artist.verified ? '✓' : ''}
                    </div>
                    <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                      {(artist.genre || 'AFROBEATS').toUpperCase()} • {artist.location || 'Sierra Leone'} •{' '}
                      <strong style={{ color: '#34d399' }}>
                        {(Number(artist.followers) || 0).toLocaleString()} followers
                      </strong>
                      {linkedCount > 0 ? ` • ${linkedCount} social${linkedCount === 1 ? '' : 's'}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => toggleField(artist, 'verified')} style={btnSecondary}>
                    {artist.verified ? 'Verified' : 'Unverified'}
                  </button>
                  <button type="button" onClick={() => toggleField(artist, 'published')} style={btnSecondary}>
                    {artist.published ? 'Published' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => handleEdit(artist)} style={btnSecondary}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(artist.id)} style={btnDanger}>
                    Delete
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
