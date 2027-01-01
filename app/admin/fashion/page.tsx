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
  DEFAULT_FASHION_HUB,
  type FashionHubData,
  type StyleRating,
  type TopFashionista,
} from '../../lib/fashionTypes'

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
  published?: boolean
}

const FASHION_SUBCATEGORIES = ['TRENDS', 'STYLE', 'DESIGNERS', 'CULTURE']
const OCCASIONS: StyleRating['occasion'][] = [
  'Stage Performance',
  'Video Shoot',
  'Red Carpet',
  'Award Show',
  'Street Style',
]

export default function AdminFashionPage() {
  const [tab, setTab] = useState<'stories' | 'designers' | 'ratings' | 'ambassadors' | 'top10'>('designers')

  // Stories state (Supabase articles)
  const [items, setItems] = useState<Article[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [subCategory, setSubCategory] = useState('TRENDS')
  const [author, setAuthor] = useState('Zero Fashion')
  const [coverUrl, setCoverUrl] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [hot, setHot] = useState(false)
  const [published, setPublished] = useState(true)

  // Fashion Hub state (Designers, Style Ratings, SL Representatives, Top 10)
  const [hub, setHub] = useState<FashionHubData>(DEFAULT_FASHION_HUB)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [aRes, fRes] = await Promise.all([
        adminFetch<{ data: Article[] }>('/api/articles'),
        adminFetch<{ data: FashionHubData }>('/api/fashion'),
      ])
      const all = Array.isArray(aRes.data) ? aRes.data : []
      setItems(all.filter(a => (a.category || '').toUpperCase() === 'FASHION'))
      if (fRes.data) setHub(fRes.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load fashion data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const uploadImage = async (key: string, file: File | undefined, onSuccess: (url: string) => void) => {
    if (!file) return
    setUploadingKey(key)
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
      onSuccess(json.url)
    } catch (err: any) {
      setError(err.message || 'Upload failed.')
    } finally {
      setUploadingKey(null)
    }
  }

  const saveHub = async (msg = 'Fashion showcase saved live on /fashion!') => {
    setSaving(true)
    setStatusMsg('')
    setError('')
    try {
      const res = await adminFetch<{ data: FashionHubData }>('/api/fashion', {
        method: 'PUT',
        body: JSON.stringify(hub),
      })
      setHub(res.data)
      setStatusMsg(msg)
    } catch (err: any) {
      setError(err.message || 'Failed to save fashion showcase.')
    } finally {
      setSaving(false)
    }
  }

  const resetStoryForm = () => {
    setEditingId(null)
    setTitle('')
    setSubCategory('TRENDS')
    setAuthor('Zero Fashion')
    setCoverUrl('')
    setExcerpt('')
    setContent('')
    setHot(false)
    setPublished(true)
  }

  const handleStorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setStatusMsg('')
    const payload = {
      title,
      category: 'FASHION',
      read_time: subCategory,
      author,
      cover_url: coverUrl || null,
      excerpt,
      content,
      hot,
      published,
    }
    try {
      if (editingId) {
        await adminFetch(`/api/articles/${editingId}`, { method: 'PATCH', body: JSON.stringify(payload) })
        setStatusMsg('Fashion story updated.')
      } else {
        await adminFetch('/api/articles', { method: 'POST', body: JSON.stringify(payload) })
        setStatusMsg('Fashion story published to /fashion!')
      }
      resetStoryForm()
      await loadAll()
    } catch (err: any) {
      setError(err.message || 'Failed to save fashion story.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Salone Fashion Control</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Manage Designers, Celebrity Style Ratings, Miss &amp; Mr. Sierra Leone Ambassadors, Top 10 Fashionistas, and Fashion Stories.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => saveHub()} disabled={saving} style={btnPrimary}>
            {saving ? 'Saving...' : 'Save Showcase Changes'}
          </button>
          <Link href="/fashion" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View /fashion ↗
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[
          { id: 'designers', label: `✂️ Designers (${hub.designers.length})` },
          { id: 'ratings', label: `⭐ Style Ratings (${hub.styleRatings.length})` },
          { id: 'ambassadors', label: `👑 SL Representatives (${hub.ambassadors.length})` },
          { id: 'top10', label: `🏆 Top 10 (${hub.top10.length})` },
          { id: 'stories', label: `📰 Stories (${items.length})` },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            style={{
              ...btnSecondary,
              background: tab === t.id ? ADMIN_THEME.primary : 'rgba(255,255,255,0.06)',
              color: tab === t.id ? '#fff' : '#9bb4d4',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.14)', border: '1px solid rgba(16,185,129,0.35)', color: '#6ee7b7', fontSize: 13.5, fontWeight: 600 }}>
          {statusMsg}
        </div>
      )}
      {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}

      {loading ? (
        <div style={{ color: ADMIN_THEME.textMuted }}>Loading...</div>
      ) : tab === 'designers' ? (
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Sierra Leonean Designers</h2>
            <button
              type="button"
              onClick={() =>
                setHub(h => ({
                  ...h,
                  designers: [
                    {
                      id: `des-${Date.now()}`,
                      name: 'Designer Name',
                      brand: 'Brand / Label Name',
                      specialty: 'Contemporary African Couture',
                      location: 'Freetown, Sierra Leone',
                      bio: '',
                      image_url: '',
                      instagram_url: 'https://instagram.com',
                      featured: false,
                    },
                    ...h.designers,
                  ],
                }))
              }
              style={btnSecondary}
            >
              + Add Designer
            </button>
          </div>
          {hub.designers.map((d, idx) => (
            <div key={d.id} style={{ ...cardStyle, display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Brand / Label</label>
                  <input value={d.brand} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, brand: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Lead Designer</label>
                  <input value={d.name} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, name: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Specialty</label>
                  <input value={d.specialty} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, specialty: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Location</label>
                  <input value={d.location} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, location: e.target.value } : x) }))} style={inputStyle} />
                </div>
              </div>
              <input value={d.bio} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, bio: e.target.value } : x) }))} placeholder="Designer bio..." style={inputStyle} />
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {d.image_url && <img src={d.image_url} alt={d.brand} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />}
                <label style={{ ...btnSecondary, cursor: 'pointer' }}>
                  {uploadingKey === d.id ? 'Uploading...' : 'Upload Photo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => uploadImage(d.id, e.target.files?.[0], url => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, image_url: url } : x) })))} />
                </label>
                <input value={d.instagram_url} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, instagram_url: e.target.value } : x) }))} placeholder="Instagram / Portfolio URL" style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                  <input type="checkbox" checked={Boolean(d.featured)} onChange={e => setHub(h => ({ ...h, designers: h.designers.map((x, i) => i === idx ? { ...x, featured: e.target.checked } : x) }))} />
                  Spotlight
                </label>
                <button type="button" onClick={() => setHub(h => ({ ...h, designers: h.designers.filter((_, i) => i !== idx) }))} style={btnDanger}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'ratings' ? (
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Celebrity &amp; Artist Style Ratings</h2>
            <button
              type="button"
              onClick={() =>
                setHub(h => ({
                  ...h,
                  styleRatings: [
                    {
                      id: `rate-${Date.now()}`,
                      person_name: 'Artist / Celebrity Name',
                      occasion: 'Stage Performance',
                      outfit_title: 'Outfit Description',
                      designer_credit: 'Designer Name',
                      score: 9.0,
                      verdict: 'Style verdict...',
                      image_url: '',
                    },
                    ...h.styleRatings,
                  ],
                }))
              }
              style={btnSecondary}
            >
              + Rate New Look
            </button>
          </div>
          {hub.styleRatings.map((r, idx) => (
            <div key={r.id} style={{ ...cardStyle, display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Celebrity / Artist</label>
                  <input value={r.person_name} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, person_name: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Occasion</label>
                  <select value={r.occasion} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, occasion: e.target.value as any } : x) }))} style={inputStyle}>
                    {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Outfit Title</label>
                  <input value={r.outfit_title} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, outfit_title: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Designer Credit</label>
                  <input value={r.designer_credit} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, designer_credit: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Score (0–10)</label>
                  <input type="number" step="0.1" min="0" max="10" value={r.score} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, score: Number(e.target.value) } : x) }))} style={inputStyle} />
                </div>
              </div>
              <input value={r.verdict} onChange={e => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, verdict: e.target.value } : x) }))} placeholder="Fashion critic verdict..." style={inputStyle} />
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {r.image_url && <img src={r.image_url} alt={r.person_name} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />}
                <label style={{ ...btnSecondary, cursor: 'pointer' }}>
                  {uploadingKey === r.id ? 'Uploading...' : 'Upload Look Photo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => uploadImage(r.id, e.target.files?.[0], url => setHub(h => ({ ...h, styleRatings: h.styleRatings.map((x, i) => i === idx ? { ...x, image_url: url } : x) })))} />
                </label>
                <button type="button" onClick={() => setHub(h => ({ ...h, styleRatings: h.styleRatings.filter((_, i) => i !== idx) }))} style={btnDanger}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'ambassadors' ? (
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Sierra Leone Representatives (Miss &amp; Mr. SL)</h2>
            <button
              type="button"
              onClick={() =>
                setHub(h => ({
                  ...h,
                  ambassadors: [
                    ...h.ambassadors,
                    { id: `amb-${Date.now()}`, division: 'female', title: 'Miss / Mr. Title', name: 'Full Name', year: '2026', highlight: '', designer_worn: '', image_url: '' },
                  ],
                }))
              }
              style={btnSecondary}
            >
              + Add Representative
            </button>
          </div>
          {hub.ambassadors.map((a, idx) => (
            <div key={a.id} style={{ ...cardStyle, display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                <div>
                  <label style={labelStyle}>Division</label>
                  <select
                    value={a.division || (a.title.toLowerCase().startsWith('mr') ? 'male' : 'female')}
                    onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, division: e.target.value as 'female' | 'male' } : x) }))}
                    style={inputStyle}
                  >
                    <option value="female">Female (Miss)</option>
                    <option value="male">Male (Mr.)</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Title (e.g. Miss Sierra Leone)</label>
                  <input value={a.title} onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, title: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Representative Name</label>
                  <input value={a.name} onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, name: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Year</label>
                  <input value={a.year} onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, year: e.target.value } : x) }))} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Designer Worn</label>
                  <input value={a.designer_worn} onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, designer_worn: e.target.value } : x) }))} style={inputStyle} />
                </div>
              </div>
              <input value={a.highlight} onChange={e => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, highlight: e.target.value } : x) }))} placeholder="Cultural & international spotlight highlight..." style={inputStyle} />
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {a.image_url && <img src={a.image_url} alt={a.name} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />}
                <label style={{ ...btnSecondary, cursor: 'pointer' }}>
                  {uploadingKey === a.id ? 'Uploading...' : 'Upload Photo'}
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => uploadImage(a.id, e.target.files?.[0], url => setHub(h => ({ ...h, ambassadors: h.ambassadors.map((x, i) => i === idx ? { ...x, image_url: url } : x) })))} />
                </label>
                <button type="button" onClick={() => setHub(h => ({ ...h, ambassadors: h.ambassadors.filter((_, i) => i !== idx) }))} style={btnDanger}>Remove</button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'top10' ? (
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Top 10 Fashionistas &amp; Style Designers</h2>
            <button
              type="button"
              onClick={() =>
                setHub(h => ({
                  ...h,
                  top10: [
                    ...h.top10,
                    { id: `t10-${Date.now()}`, rank: h.top10.length + 1, name: 'Name', category: 'Fashionista', signature_style: 'Signature style', score: 9.0, image_url: '' },
                  ],
                }))
              }
              style={btnSecondary}
            >
              + Add Entry
            </button>
          </div>
          {hub.top10.map((t, idx) => (
            <div key={t.id} style={{ ...cardStyle, display: 'grid', gridTemplateColumns: '70px 1fr 160px 1fr 90px auto', gap: 10, alignItems: 'center' }}>
              <input type="number" min="1" max="10" value={t.rank} onChange={e => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, rank: Number(e.target.value) } : x) }))} style={inputStyle} />
              <input value={t.name} onChange={e => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, name: e.target.value } : x) }))} style={inputStyle} />
              <select value={t.category} onChange={e => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, category: e.target.value as TopFashionista['category'] } : x) }))} style={inputStyle}>
                <option value="Designer">Designer</option>
                <option value="Fashionista">Fashionista</option>
                <option value="Celebrity Stylist">Celebrity Stylist</option>
                <option value="Model">Model</option>
              </select>
              <input value={t.signature_style} onChange={e => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, signature_style: e.target.value } : x) }))} style={inputStyle} />
              <input type="number" step="0.1" min="0" max="10" value={t.score} onChange={e => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, score: Number(e.target.value) } : x) }))} style={inputStyle} />
              <div style={{ display: 'flex', gap: 6 }}>
                <label style={{ ...btnSecondary, cursor: 'pointer', padding: '8px 10px' }}>
                  📷
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => uploadImage(t.id, e.target.files?.[0], url => setHub(h => ({ ...h, top10: h.top10.map((x, i) => i === idx ? { ...x, image_url: url } : x) })))} />
                </label>
                <button type="button" onClick={() => setHub(h => ({ ...h, top10: h.top10.filter((_, i) => i !== idx) }))} style={btnDanger}>✕</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          <form onSubmit={handleStorySubmit} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{editingId ? 'Edit Fashion Story' : 'Post New Fashion Story'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
              <div>
                <label style={labelStyle}>Title *</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Fashion Category</label>
                <select value={subCategory} onChange={e => setSubCategory(e.target.value)} style={inputStyle}>
                  {FASHION_SUBCATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Author</label>
                <input value={author} onChange={e => setAuthor(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cover Image URL</label>
                <input value={coverUrl} onChange={e => setCoverUrl(e.target.value)} style={inputStyle} />
              </div>
            </div>
            <input value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Short summary..." style={inputStyle} />
            <textarea required rows={3} value={content} onChange={e => setContent(e.target.value)} placeholder="Story content..." style={inputStyle} />
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> Published</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="checkbox" checked={hot} onChange={e => setHot(e.target.checked)} /> Hot</label>
              <button type="submit" disabled={saving} style={{ ...btnPrimary, marginLeft: 'auto' }}>{saving ? 'Saving...' : editingId ? 'Update Story' : 'Publish Story'}</button>
            </div>
          </form>

          <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Fashion Stories ({items.length})</h2>
            {items.map(item => (
              <div key={item.id} style={{ padding: 12, borderRadius: 10, background: '#061020', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>{item.read_time || 'TRENDS'} • {item.author}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => { setEditingId(item.id); setTitle(item.title); setSubCategory(FASHION_SUBCATEGORIES.includes((item.read_time || '').toUpperCase()) ? (item.read_time || '').toUpperCase() : 'TRENDS'); setAuthor(item.author || 'Zero Fashion'); setCoverUrl(item.cover_url || ''); setExcerpt(item.excerpt || ''); setContent(item.content || ''); setHot(Boolean(item.hot)); setPublished(item.published !== false) }} style={btnSecondary}>Edit</button>
                  <button type="button" onClick={async () => { if (confirm('Delete story?')) { await adminFetch(`/api/articles/${item.id}`, { method: 'DELETE' }); await loadAll() } }} style={btnDanger}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
