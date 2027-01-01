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
import { getYouTubeThumbnail } from '../../lib/youtube'

interface VideoArticle {
  id: string
  title: string
  author?: string
  excerpt?: string
  content?: string
  cover_url?: string
  read_time?: string
  hot?: boolean
  published?: boolean
}

const VIDEO_CATEGORIES = [
  'MUSIC VIDEO',
  'INTERVIEW',
  'BEHIND THE SCENES',
  'FASHION',
  'EVENT',
  'COUNTDOWN',
]

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<VideoArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('Zero Entertainment')
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [videoCategory, setVideoCategory] = useState('MUSIC VIDEO')
  const [duration, setDuration] = useState('3:40')
  const [coverUrl, setCoverUrl] = useState('')
  const [hot, setHot] = useState(false)
  const [published, setPublished] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadVideos = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: any[] }>('/api/articles')
      const all = Array.isArray(res.data) ? res.data : []
      setVideos(all.filter(a => (a.category || '').toUpperCase() === 'VIDEOS'))
    } catch (err: any) {
      setError(err.message || 'Failed to load videos.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVideos()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setArtist('Zero Entertainment')
    setYoutubeUrl('')
    setVideoCategory('MUSIC VIDEO')
    setDuration('3:40')
    setCoverUrl('')
    setHot(false)
    setPublished(true)
  }

  const autoThumb = coverUrl.trim() || getYouTubeThumbnail(youtubeUrl) || ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')

    const payload = {
      title,
      category: 'VIDEOS',
      author: artist || 'Zero Entertainment',
      excerpt: videoCategory,
      content: youtubeUrl.trim(),
      read_time: duration || '3:40',
      cover_url: autoThumb || null,
      hot,
      published,
    }

    try {
      if (editingId) {
        await adminFetch(`/api/articles/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setStatusMsg('Video updated.')
      } else {
        await adminFetch('/api/articles', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setStatusMsg('YouTube video published to /videos!')
      }
      resetForm()
      await loadVideos()
    } catch (err: any) {
      setError(err.message || 'Failed to save video.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (v: VideoArticle) => {
    setEditingId(v.id)
    setTitle(v.title || '')
    setArtist(v.author || 'Zero Entertainment')
    setYoutubeUrl(v.content || '')
    setVideoCategory(v.excerpt || 'MUSIC VIDEO')
    setDuration(v.read_time || '3:40')
    setCoverUrl(v.cover_url || '')
    setHot(Boolean(v.hot))
    setPublished(v.published !== false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this video?')) return
    try {
      await adminFetch(`/api/articles/${id}`, { method: 'DELETE' })
      await loadVideos()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Videos &amp; YouTube Links</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Add YouTube video links for /videos. Clicking any video on the website opens it directly on YouTube.
          </p>
        </div>
        <Link href="/videos" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View /videos ↗
        </Link>
      </div>

      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? 'Edit YouTube Video' : 'Add YouTube Video'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} style={btnSecondary}>
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Video Title *</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Bebe — Official Music Video"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Artist / Channel *</label>
            <input
              required
              value={artist}
              onChange={e => setArtist(e.target.value)}
              placeholder="Drizilik"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={videoCategory}
              onChange={e => setVideoCategory(e.target.value)}
              style={inputStyle}
            >
              {VIDEO_CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Duration</label>
            <input
              value={duration}
              onChange={e => setDuration(e.target.value)}
              placeholder="3:42"
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>YouTube Link (URL) *</label>
            <input
              required
              type="url"
              value={youtubeUrl}
              onChange={e => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Custom Thumbnail URL (optional — auto-fetched from YouTube)</label>
            <input
              value={coverUrl}
              onChange={e => setCoverUrl(e.target.value)}
              placeholder="Leave blank to use YouTube thumbnail"
              style={inputStyle}
            />
          </div>
        </div>

        {autoThumb && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src={autoThumb}
              alt="Video thumbnail preview"
              style={{ width: 140, height: 80, objectFit: 'cover', borderRadius: 10, border: `1px solid ${ADMIN_THEME.border}` }}
            />
            <span style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>Thumbnail preview</span>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} />
            Published on /videos
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={hot} onChange={e => setHot(e.target.checked)} />
            Mark as Hot
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? 'Update Video' : 'Publish Video'}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>All Videos ({videos.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading videos...</div>
        ) : videos.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No YouTube videos added yet.</div>
        ) : (
          videos.map(v => {
            const thumb = v.cover_url || getYouTubeThumbnail(v.content)
            return (
              <div
                key={v.id}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 220, flex: 1 }}>
                  {thumb && (
                    <img
                      src={thumb}
                      alt={v.title}
                      style={{ width: 88, height: 52, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{v.title}</div>
                    <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                      {v.author || 'Zero Entertainment'} • {v.excerpt || 'VIDEO'} • {v.read_time || '3:40'}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {v.content && (
                    <a
                      href={v.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ ...btnSecondary, textDecoration: 'none' }}
                    >
                      YouTube ↗
                    </a>
                  )}
                  <button type="button" onClick={() => handleEdit(v)} style={btnSecondary}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(v.id)} style={btnDanger}>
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
