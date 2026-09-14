'use client'

import { useState, useEffect } from 'react'
import { DataTable } from '../../components/admin/DataTable'
import { Modal } from '../../components/admin/Modal'
import { useAdminData } from '../../hooks/useAdminData'

interface Artist {
  id: string
  name: string
}

export default function AdminRankingsPage() {
  const { data: rankings, loading, refetch } = useAdminData('/api/rankings')
  const [artists, setArtists] = useState<Artist[]>([])
  const [loadingArtists, setLoadingArtists] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRanking, setEditingRanking] = useState<any>(null)
  const [formData, setFormData] = useState({
    artist_id: '', position: 1, genre: 'AFROBEATS', streams: 0,
    weeks: 1, trend: 'stable', editor_note: '', published: false
  })

  useEffect(() => {
    fetch('/api/artists')
      .then(r => r.json())
      .then(json => setArtists(json.data || []))
      .catch(() => {})
      .finally(() => setLoadingArtists(false))
  }, [])

  const artistName = (id: string) => artists.find(a => a.id === id)?.name ?? id.slice(0, 8) + '…'

  const handleOpenModal = (ranking?: any) => {
    if (ranking) {
      setEditingRanking(ranking)
      setFormData({
        artist_id: ranking.artist_id || '',
        position: ranking.position || 1,
        genre: ranking.genre || 'AFROBEATS',
        streams: ranking.streams || 0,
        weeks: ranking.weeks || 1,
        trend: ranking.trend || 'stable',
        editor_note: ranking.editor_note || '',
        published: ranking.published || false
      })
    } else {
      setEditingRanking(null)
      setFormData({
        artist_id: artists[0]?.id ?? '',
        position: 1, genre: 'AFROBEATS', streams: 0,
        weeks: 1, trend: 'stable', editor_note: '', published: false
      })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editingRanking ? 'PATCH' : 'POST'
    const url = editingRanking ? `/api/rankings/${editingRanking.id}` : '/api/rankings'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    if (res.ok) {
      setIsModalOpen(false)
      refetch()
    } else {
      alert('Failed to save ranking')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ranking?')) return
    const res = await fetch(`/api/rankings/${id}`, { method: 'DELETE' })
    if (res.ok) refetch()
  }

  const trendLabel = (t: string) =>
    t === 'up' ? '📈 Up' : t === 'down' ? '📉 Down' : t === 'new' ? '🆕 New' : '➖ Stable'

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: '1px solid rgba(255,255,255,0.1)', background: '#0d1f3a',
    color: '#fff', fontSize: 13, fontFamily: 'inherit', boxSizing: 'border-box',
  }

  const columns = [
    { key: 'position', label: 'POS', render: (item: any) => (
      <strong style={{ color: '#7ab0ff' }}>#{item.position}</strong>
    )},
    { key: 'artist_id', label: 'ARTIST', render: (item: any) => (
      <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{artistName(item.artist_id)}</span>
    )},
    { key: 'genre', label: 'GENRE', render: (item: any) => (
      <span style={{ color: '#7da8ff', fontSize: 12, fontWeight: 700, letterSpacing: 0.5 }}>{item.genre}</span>
    )},
    { key: 'trend', label: 'TREND', render: (item: any) => trendLabel(item.trend) },
    { key: 'published', label: 'STATUS', render: (item: any) => (
      <span style={{
        padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
        background: item.published ? 'rgba(26,255,111,0.12)' : 'rgba(255,255,255,0.06)',
        color: item.published ? '#26ff6f' : '#6a8aaa',
      }}>
        {item.published ? 'Live' : 'Draft'}
      </span>
    )},
    { key: 'actions', label: 'ACTIONS', render: (item: any) => (
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => handleOpenModal(item)} style={{ background: 'transparent', border: 'none', color: '#1a6fff', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Edit</button>
        <button onClick={() => handleDelete(item.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', fontWeight: 600, fontSize: 13 }}>Delete</button>
      </div>
    )}
  ]

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: '#fff' }}>Rankings</h1>
          <p style={{ fontSize: 14, color: '#9db4d8', margin: '4px 0 0' }}>Manage the leaderboards and top charts.</p>
        </div>
        <button onClick={() => handleOpenModal()} disabled={loadingArtists} style={{
          background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)', color: '#fff',
          padding: '10px 20px', borderRadius: 14, border: 'none', fontWeight: 700,
          cursor: loadingArtists ? 'not-allowed' : 'pointer', opacity: loadingArtists ? 0.7 : 1,
        }}>
          + Add Ranking
        </button>
      </div>

      {loading ? <p style={{ color: '#6a8aaa' }}>Loading rankings…</p> : <DataTable columns={columns} data={rankings} />}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRanking ? 'Edit Ranking' : 'New Ranking'}>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>

          {/* Artist Dropdown */}
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>ARTIST *</label>
            {loadingArtists ? (
              <p style={{ color: '#6a8aaa', fontSize: 13 }}>Loading artists…</p>
            ) : artists.length === 0 ? (
              <p style={{ color: '#ff8080', fontSize: 13 }}>No artists found. Add an artist first.</p>
            ) : (
              <select
                required
                value={formData.artist_id}
                onChange={e => setFormData({ ...formData, artist_id: e.target.value })}
                style={inputStyle}
              >
                <option value="">Select artist…</option>
                {artists.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Position & Trend */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>POSITION</label>
              <input
                type="number" required min={1}
                value={formData.position}
                onChange={e => setFormData({ ...formData, position: parseInt(e.target.value) })}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>TREND</label>
              <select
                value={formData.trend}
                onChange={e => setFormData({ ...formData, trend: e.target.value })}
                style={inputStyle}
              >
                <option value="stable">Stable —</option>
                <option value="up">Up ↑</option>
                <option value="down">Down ↓</option>
                <option value="new">New Entry</option>
              </select>
            </div>
          </div>

          {/* Genre */}
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>GENRE</label>
            <select
              value={formData.genre}
              onChange={e => setFormData({ ...formData, genre: e.target.value })}
              style={inputStyle}
            >
              <option value="AFROBEATS">AFROBEATS</option>
              <option value="HIP-HOP">HIP-HOP</option>
              <option value="R&B">R&B</option>
              <option value="AFRO-FUSION">AFRO-FUSION</option>
              <option value="REGGAE">REGGAE</option>
              <option value="POP">POP</option>
            </select>
          </div>

          {/* Streams & Weeks */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>STREAMS</label>
              <input
                type="number" min={0}
                value={formData.streams}
                onChange={e => setFormData({ ...formData, streams: parseInt(e.target.value) })}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>WEEKS ON CHART</label>
              <input
                type="number" min={1}
                value={formData.weeks}
                onChange={e => setFormData({ ...formData, weeks: parseInt(e.target.value) })}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Editor Note */}
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4', fontWeight: 700 }}>EDITOR'S NOTE</label>
            <textarea
              value={formData.editor_note}
              onChange={e => setFormData({ ...formData, editor_note: e.target.value })}
              style={{ ...inputStyle, resize: 'vertical' }}
              rows={2}
              placeholder="e.g. Dominating charts with their new single…"
            />
          </div>

          {/* Published */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox" id="ranking-published"
              checked={formData.published}
              onChange={e => setFormData({ ...formData, published: e.target.checked })}
              style={{ accentColor: '#1a6fff', width: 16, height: 16 }}
            />
            <label htmlFor="ranking-published" style={{ color: '#9db4d8', fontSize: 13 }}>Published (visible on site)</label>
          </div>

          <button
            type="submit"
            disabled={!formData.artist_id}
            style={{
              padding: '12px 0',
              background: formData.artist_id ? 'linear-gradient(135deg, #1a6fff, #0a3d9e)' : 'rgba(255,255,255,0.1)',
              color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700,
              cursor: formData.artist_id ? 'pointer' : 'not-allowed', fontSize: 14,
            }}
          >
            {editingRanking ? 'Save Changes' : 'Add Ranking'}
          </button>
        </form>
      </Modal>
    </div>
  )
}

