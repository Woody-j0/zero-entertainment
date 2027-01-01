'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ADMIN_THEME,
  adminFetch,
  btnPrimary,
  btnSecondary,
  cardStyle,
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'

interface Article {
  id: string
  title: string
  category?: string
  author?: string
  hot?: boolean
  featured?: boolean
  published?: boolean
}

interface Song {
  id: string
  title: string
  artist: string
  genre?: string
  plays?: number
  hot?: boolean
  published?: boolean
}

export default function AdminTrendingPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  // Quick-post trending story
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('NEWS')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [saving, setSaving] = useState(false)

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [aRes, sRes] = await Promise.all([
        adminFetch<{ data: Article[] }>('/api/articles'),
        adminFetch<{ data: Song[] }>('/api/songs'),
      ])
      setArticles(Array.isArray(aRes.data) ? aRes.data : [])
      setSongs(Array.isArray(sRes.data) ? sRes.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load trending content.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleQuickPost = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')
    try {
      await adminFetch('/api/articles', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          excerpt,
          content,
          cover_url: coverUrl || null,
          hot: true,
          featured: true,
          published: true,
        }),
      })
      setTitle('')
      setExcerpt('')
      setContent('')
      setCoverUrl('')
      setStatusMsg('Trending story published to /trending!')
      await loadAll()
    } catch (err: any) {
      setError(err.message || 'Failed to publish trending story.')
    } finally {
      setSaving(false)
    }
  }

  const toggleArticleFlag = async (article: Article, field: 'hot' | 'featured' | 'published') => {
    try {
      await adminFetch(`/api/articles/${article.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !article[field] }),
      })
      await loadAll()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const toggleSongFlag = async (song: Song, field: 'hot' | 'published') => {
    try {
      await adminFetch(`/api/songs/${song.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !song[field] }),
      })
      await loadAll()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const hotArticlesCount = articles.filter(a => a.hot || a.featured).length
  const hotSongsCount = songs.filter(s => s.hot).length

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Trending Control</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Curate what appears on the live Trending page ({hotArticlesCount} hot/featured stories, {hotSongsCount} hot tracks).
          </p>
        </div>
        <Link href="/trending" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View /trending ↗
        </Link>
      </div>

      {/* Quick Post Trending Story */}
      <form onSubmit={handleQuickPost} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>🔥 Quick-Post Trending Story</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Headline *</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What is trending right now?"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
              {['NEWS', 'MUSIC', 'SPORTS', 'EVENTS', 'FASHION', 'VIDEOS'].map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Cover Image URL</label>
            <input
              value={coverUrl}
              onChange={e => setCoverUrl(e.target.value)}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Short Excerpt</label>
          <input
            value={excerpt}
            onChange={e => setExcerpt(e.target.value)}
            placeholder="Brief summary..."
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Story Content *</label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Write the trending story..."
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={saving} style={btnPrimary}>
            {saving ? 'Publishing...' : 'Publish to Trending'}
          </button>
        </div>
        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      {/* Articles Trending Toggles */}
      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Stories on Trending ({articles.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading...</div>
        ) : articles.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No articles yet.</div>
        ) : (
          articles.map(article => (
            <div
              key={article.id}
              style={{
                padding: 12,
                borderRadius: 12,
                background: '#061020',
                border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{article.title}</div>
                <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                  {article.category || 'NEWS'} • {article.author || 'Zero Entertainment'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => toggleArticleFlag(article, 'hot')}
                  style={{
                    ...btnSecondary,
                    color: article.hot ? '#fda4af' : '#9bb4d4',
                    background: article.hot ? 'rgba(244,63,94,0.16)' : 'rgba(255,255,255,0.05)',
                  }}
                >
                  {article.hot ? '🔥 Hot' : 'Not Hot'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleArticleFlag(article, 'featured')}
                  style={{
                    ...btnSecondary,
                    color: article.featured ? '#9ec0ff' : '#9bb4d4',
                    background: article.featured ? 'rgba(26,111,255,0.22)' : 'rgba(255,255,255,0.05)',
                  }}
                >
                  {article.featured ? '★ Featured' : 'Standard'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleArticleFlag(article, 'published')}
                  style={{
                    ...btnSecondary,
                    color: article.published ? '#6ee7b7' : '#fcd34d',
                  }}
                >
                  {article.published ? 'Published' : 'Draft'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Songs Trending Toggles */}
      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Music Tracks on Trending ({songs.length})</h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading...</div>
        ) : songs.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No songs yet.</div>
        ) : (
          songs.map(song => (
            <div
              key={song.id}
              style={{
                padding: 12,
                borderRadius: 12,
                background: '#061020',
                border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{song.title}</div>
                <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                  {song.artist} • {song.genre || 'AFROBEATS'} • {(song.plays || 0).toLocaleString()} plays
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => toggleSongFlag(song, 'hot')}
                  style={{
                    ...btnSecondary,
                    color: song.hot ? '#fda4af' : '#9bb4d4',
                    background: song.hot ? 'rgba(244,63,94,0.16)' : 'rgba(255,255,255,0.05)',
                  }}
                >
                  {song.hot ? '🔥 Trending' : 'Normal'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSongFlag(song, 'published')}
                  style={{
                    ...btnSecondary,
                    color: song.published ? '#6ee7b7' : '#fcd34d',
                  }}
                >
                  {song.published ? 'Published' : 'Draft'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
