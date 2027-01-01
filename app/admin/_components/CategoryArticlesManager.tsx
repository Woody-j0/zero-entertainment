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

interface Article {
  id: string
  title: string
  excerpt?: string
  content?: string
  category?: string
  author?: string
  cover_url?: string
  hot?: boolean
  published?: boolean
}

export default function CategoryArticlesManager({
  category,
  title,
  description,
  publicHref,
  itemLabel = 'Post',
}: {
  category: string
  title: string
  description: string
  publicHref: string
  itemLabel?: string
}) {
  const [items, setItems] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const [headline, setHeadline] = useState('')
  const [author, setAuthor] = useState('Zero Entertainment')
  const [coverUrl, setCoverUrl] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [hot, setHot] = useState(false)
  const [published, setPublished] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: Article[] }>('/api/articles')
      const all = Array.isArray(res.data) ? res.data : []
      setItems(all.filter(a => (a.category || '').toUpperCase() === category.toUpperCase()))
    } catch (err: any) {
      setError(err.message || `Failed to load ${title.toLowerCase()}.`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [category])

  const resetForm = () => {
    setEditingId(null)
    setHeadline('')
    setAuthor('Zero Entertainment')
    setCoverUrl('')
    setExcerpt('')
    setContent('')
    setHot(false)
    setPublished(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')

    const payload = {
      title: headline,
      category: category.toUpperCase(),
      author,
      cover_url: coverUrl || null,
      excerpt,
      content,
      hot,
      published,
    }

    try {
      if (editingId) {
        await adminFetch(`/api/articles/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setStatusMsg(`${itemLabel} updated.`)
      } else {
        await adminFetch('/api/articles', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setStatusMsg(`${itemLabel} published.`)
      }
      resetForm()
      await load()
    } catch (err: any) {
      setError(err.message || `Failed to save ${itemLabel.toLowerCase()}.`)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item: Article) => {
    setEditingId(item.id)
    setHeadline(item.title || '')
    setAuthor(item.author || 'Zero Entertainment')
    setCoverUrl(item.cover_url || '')
    setExcerpt(item.excerpt || '')
    setContent(item.content || '')
    setHot(Boolean(item.hot))
    setPublished(Boolean(item.published))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id: string) => {
    if (!confirm(`Delete this ${itemLabel.toLowerCase()}?`)) return
    try {
      await adminFetch(`/api/articles/${id}`, { method: 'DELETE' })
      await load()
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{title}</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>{description}</p>
        </div>
        <Link href={publicHref} target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View {publicHref} ↗
        </Link>
      </div>

      <form onSubmit={handleSubmit} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingId ? `Edit ${itemLabel}` : `Post New ${itemLabel}`}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} style={btnSecondary}>
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Title *</label>
            <input required value={headline} onChange={e => setHeadline(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Author / Host</label>
            <input value={author} onChange={e => setAuthor(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Media / Cover URL</label>
            <input value={coverUrl} onChange={e => setCoverUrl(e.target.value)} placeholder="https://..." style={inputStyle} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Short Summary</label>
          <input value={excerpt} onChange={e => setExcerpt(e.target.value)} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Details / Content *</label>
          <textarea required rows={4} value={content} onChange={e => setContent(e.target.value)} style={inputStyle} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} />
            Published
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={hot} onChange={e => setHot(e.target.checked)} />
            Hot / Trending
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingId ? `Update ${itemLabel}` : `Publish ${itemLabel}`}
            </button>
          </div>
        </div>

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
          All {title} ({items.length})
        </h2>
        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>No {title.toLowerCase()} posted yet.</div>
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
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                  {item.author || 'Zero Entertainment'} • {item.published ? 'Published' : 'Draft'}
                  {item.hot ? ' • 🔥 Hot' : ''}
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
