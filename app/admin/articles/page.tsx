'use client'

import { useEffect, useMemo, useState } from 'react'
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

interface Article {
  id: string
  title: string
  excerpt?: string
  content?: string
  category?: string
  author?: string
  read_time?: string
  cover_url?: string
  hot?: boolean
  featured?: boolean
  published?: boolean
  created_at?: string
}

const CATEGORIES = ['NEWS', 'SPORTS', 'EVENTS', 'FASHION', 'VIDEOS', 'MUSIC']

const emptyForm = {
  title: '',
  excerpt: '',
  content: '',
  category: 'NEWS',
  author: 'Zero Entertainment',
  read_time: '3 min read',
  cover_url: '',
  hot: false,
  featured: false,
  published: true,
}

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const loadArticles = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: Article[] }>('/api/articles')
      setArticles(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load articles.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadArticles()
  }, [])

  const filtered = useMemo(() => {
    return articles.filter(a => {
      const matchesCat = categoryFilter === 'ALL' || (a.category || 'NEWS').toUpperCase() === categoryFilter
      const q = search.trim().toLowerCase()
      const matchesQ =
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.author?.toLowerCase().includes(q) ||
        a.excerpt?.toLowerCase().includes(q)
      return matchesCat && matchesQ
    })
  }, [articles, categoryFilter, search])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')

    try {
      if (editingId) {
        await adminFetch(`/api/articles/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
        setStatusMsg('Article updated.')
      } else {
        await adminFetch('/api/articles', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        setStatusMsg('Article posted to website.')
      }
      setForm(emptyForm)
      setEditingId(null)
      await loadArticles()
    } catch (err: any) {
      setError(err.message || 'Failed to save article.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (article: Article) => {
    setEditingId(article.id)
    setForm({
      title: article.title || '',
      excerpt: article.excerpt || '',
      content: article.content || '',
      category: (article.category || 'NEWS').toUpperCase(),
      author: article.author || 'Zero Entertainment',
      read_time: article.read_time || '3 min read',
      cover_url: article.cover_url || '',
      hot: Boolean(article.hot),
      featured: Boolean(article.featured),
      published: Boolean(article.published),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleFlag = async (article: Article, field: 'published' | 'hot' | 'featured') => {
    try {
      await adminFetch(`/api/articles/${article.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !article[field] }),
      })
      await loadArticles()
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this article permanently?')) return
    try {
      await adminFetch(`/api/articles/${id}`, { method: 'DELETE' })
      if (editingId === id) {
        setEditingId(null)
        setForm(emptyForm)
      }
      await loadArticles()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Articles & Editorial</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Post to News, Sports, Events, Fashion, Videos, and the Homepage Trending Ticker.
          </p>
        </div>
      </div>

      {/* Create / Edit Form */}
      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? 'Edit Article' : 'Post New Article'}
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Title *</label>
            <input
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Breaking: Salone Music Awards..."
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              style={inputStyle}
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Author</label>
            <input
              value={form.author}
              onChange={e => setForm(f => ({ ...f, author: e.target.value }))}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Read Time</label>
            <input
              value={form.read_time}
              onChange={e => setForm(f => ({ ...f, read_time: e.target.value }))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Cover Image URL</label>
            <input
              value={form.cover_url}
              onChange={e => setForm(f => ({ ...f, cover_url: e.target.value }))}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Short Excerpt</label>
            <input
              value={form.excerpt}
              onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
              placeholder="1-2 sentence summary shown on cards"
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Full Article Content *</label>
          <textarea
            required
            rows={5}
            value={form.content}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
            placeholder="Write the full story here..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm(f => ({ ...f, published: e.target.checked }))}
            />
            Published (Live on Website)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.hot}
              onChange={e => setForm(f => ({ ...f, hot: e.target.checked }))}
            />
            Mark as Hot / Trending
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))}
            />
            Featured on Homepage
          </label>

          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? 'Update Article' : 'Publish Article'}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      {/* Filters & List */}
      <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            style={{ ...inputStyle, maxWidth: 280 }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['ALL', ...CATEGORIES].map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                style={{
                  ...btnSecondary,
                  padding: '6px 11px',
                  fontSize: 11.5,
                  background: categoryFilter === cat ? ADMIN_THEME.primary : 'rgba(255,255,255,0.05)',
                  color: categoryFilter === cat ? '#fff' : '#9bb4d4',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading articles...</div>
        ) : filtered.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No articles found.</div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {filtered.map(article => (
              <div
                key={article.id}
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
                <div style={{ minWidth: 220, flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{article.title}</div>
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted, marginTop: 3 }}>
                    {article.category || 'NEWS'} • {article.author || 'Zero Entertainment'} •{' '}
                    {article.read_time || '3 min read'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => toggleFlag(article, 'published')}
                    style={{
                      ...btnSecondary,
                      padding: '6px 10px',
                      fontSize: 11.5,
                      background: article.published ? 'rgba(16,185,129,0.16)' : 'rgba(245,158,11,0.16)',
                      color: article.published ? '#6ee7b7' : '#fcd34d',
                    }}
                  >
                    {article.published ? 'Published' : 'Draft'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFlag(article, 'hot')}
                    style={{
                      ...btnSecondary,
                      padding: '6px 10px',
                      fontSize: 11.5,
                      color: article.hot ? '#fda4af' : '#9bb4d4',
                    }}
                  >
                    {article.hot ? '🔥 Hot' : 'Normal'}
                  </button>
                  <button type="button" onClick={() => handleEdit(article)} style={btnSecondary}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(article.id)} style={btnDanger}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
