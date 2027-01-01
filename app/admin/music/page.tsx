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

interface StreamingLinks {
  spotify?: string
  apple_music?: string
  audiomack?: string
  youtube_music?: string
  boomplay?: string
  soundcloud?: string
}

interface Song {
  id: string
  title: string
  artist: string
  genre?: string
  duration?: string
  plays?: number
  new_release?: boolean
  hot?: boolean
  published?: boolean
  audio_url?: string
  cover_url?: string
  streaming_links?: StreamingLinks
}

const GENRES = [
  'AFROBEATS',
  'AFROSOUNDS',
  'AFRO-RUDENESS',
  'AFRO-FUSION',
  'SOCA',
  'BUBU',
  'AFRO-POP',
  'HIP-HOP',
  'R&B',
  'DANCEHALL',
  'REGGAE',
  'AMAPIANO',
  'GOSPEL',
  'POP',
]

const emptyStreaming: StreamingLinks = {
  spotify: '',
  apple_music: '',
  audiomack: '',
  youtube_music: '',
  boomplay: '',
  soundcloud: '',
}

const emptySong = {
  title: '',
  artist: '',
  genre: 'AFROBEATS',
  duration: '3:15',
  plays: 0,
  audio_url: '',
  cover_url: '',
  new_release: true,
  hot: false,
  published: true,
  streaming_links: { ...emptyStreaming },
}

const PLATFORMS: { key: keyof StreamingLinks; label: string; placeholder: string }[] = [
  { key: 'spotify', label: 'Spotify URL', placeholder: 'https://open.spotify.com/track/...' },
  { key: 'apple_music', label: 'Apple Music URL', placeholder: 'https://music.apple.com/...' },
  { key: 'audiomack', label: 'Audiomack URL', placeholder: 'https://audiomack.com/...' },
  { key: 'youtube_music', label: 'YouTube Music URL', placeholder: 'https://music.youtube.com/...' },
  { key: 'boomplay', label: 'Boomplay URL', placeholder: 'https://www.boomplay.com/...' },
  { key: 'soundcloud', label: 'SoundCloud URL', placeholder: 'https://soundcloud.com/...' },
]

export default function AdminMusicPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptySong)
  const [saving, setSaving] = useState(false)

  const loadSongs = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: Song[] }>('/api/songs')
      setSongs(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load songs.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSongs()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')

    try {
      if (editingId) {
        await adminFetch(`/api/songs/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
        setStatusMsg('Song and streaming links updated.')
      } else {
        await adminFetch('/api/songs', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        setStatusMsg('Song published to Music page!')
      }
      setEditingId(null)
      setForm({ ...emptySong, streaming_links: { ...emptyStreaming } })
      await loadSongs()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (s: Song) => {
    setEditingId(s.id)
    setForm({
      title: s.title || '',
      artist: s.artist || '',
      genre: (s.genre || 'AFROBEATS').toUpperCase(),
      duration: s.duration || '3:15',
      plays: Number(s.plays) || 0,
      audio_url: s.audio_url || '',
      cover_url: s.cover_url || '',
      new_release: Boolean(s.new_release),
      hot: Boolean(s.hot),
      published: Boolean(s.published),
      streaming_links: {
        ...emptyStreaming,
        ...(s.streaming_links || {}),
      },
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const togglePublished = async (s: Song) => {
    try {
      await adminFetch(`/api/songs/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !s.published }),
      })
      await loadSongs()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this song permanently?')) return
    try {
      await adminFetch(`/api/songs/${id}`, { method: 'DELETE' })
      await loadSongs()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Music &amp; Streaming Links</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Upload songs and attach Spotify, Apple Music, Audiomack, YouTube Music, Boomplay, and SoundCloud links.
          </p>
        </div>
        <Link href="/music" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View /music ↗
        </Link>
      </div>

      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? 'Edit Song & Streaming Links' : 'Post New Song'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null)
                setForm({ ...emptySong, streaming_links: { ...emptyStreaming } })
              }}
              style={btnSecondary}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Track Title *</label>
            <input
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Salone Anthem"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Artist Name *</label>
            <input
              required
              value={form.artist}
              onChange={e => setForm(f => ({ ...f, artist: e.target.value }))}
              placeholder="Drizilik"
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
              {GENRES.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Duration</label>
            <input
              value={form.duration}
              onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
              placeholder="3:20"
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Cover / Flyer Image URL</label>
          <input
            value={form.cover_url}
            onChange={e => setForm(f => ({ ...f, cover_url: e.target.value }))}
            placeholder="https://..."
            style={inputStyle}
          />
          {form.cover_url && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={form.cover_url}
                alt="Song cover preview"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 10,
                  objectFit: 'cover',
                  border: `1px solid ${ADMIN_THEME.border}`,
                }}
              />
              <span style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>Cover / Flyer preview</span>
            </div>
          )}
        </div>

        {/* Streaming Platform Links */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: '#061020',
            border: `1px solid ${ADMIN_THEME.borderSubtle}`,
            display: 'grid',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#9ec0ff' }}>
            Streaming Platform Links (Shown when users click the song on /music)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            {PLATFORMS.map(p => (
              <div key={p.key}>
                <label style={labelStyle}>{p.label}</label>
                <input
                  type="url"
                  value={form.streaming_links[p.key] || ''}
                  onChange={e =>
                    setForm(f => ({
                      ...f,
                      streaming_links: { ...f.streaming_links, [p.key]: e.target.value },
                    }))
                  }
                  placeholder={p.placeholder}
                  style={inputStyle}
                />
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm(f => ({ ...f, published: e.target.checked }))}
            />
            Published
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.new_release}
              onChange={e => setForm(f => ({ ...f, new_release: e.target.checked }))}
            />
            New Release
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={form.hot}
              onChange={e => setForm(f => ({ ...f, hot: e.target.checked }))}
            />
            Hot Track
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? 'Update Song' : 'Publish Song'}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>All Songs ({songs.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading songs...</div>
        ) : songs.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No songs found.</div>
        ) : (
          songs.map((song, idx) => {
            const linkedCount = Object.values(song.streaming_links || {}).filter(Boolean).length
            return (
              <div
                key={song.id}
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
                  <span
                    style={{
                      width: 26,
                      textAlign: 'center',
                      fontSize: 13,
                      fontWeight: 800,
                      color: ADMIN_THEME.textMuted,
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}.
                  </span>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: 'rgba(26,111,255,0.16)',
                      border: `1px solid ${ADMIN_THEME.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontSize: 20,
                    }}
                  >
                    {song.cover_url ? (
                      <img
                        src={song.cover_url}
                        alt={song.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      '🎵'
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{song.title}</div>
                    <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                      {song.artist} • {song.genre || 'AFROBEATS'} • {song.duration || '3:00'} •{' '}
                      <span style={{ color: linkedCount > 0 ? '#6ee7b7' : '#88a2c4' }}>
                        {linkedCount} streaming link{linkedCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => togglePublished(song)}
                    style={{
                      ...btnSecondary,
                      color: song.published ? '#6ee7b7' : '#fcd34d',
                    }}
                  >
                    {song.published ? 'Published' : 'Draft'}
                  </button>
                  <button type="button" onClick={() => handleEdit(song)} style={btnSecondary}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(song.id)} style={btnDanger}>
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
