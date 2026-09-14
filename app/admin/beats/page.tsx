'use client'

import { useState, useEffect } from 'react'

interface Beat {
  id: string
  title: string
  producer: string
  genre: string
  price_mp3: number
  price_wav?: number
  cover_url: string
  audio_url: string
  is_available: boolean
}

export default function AdminBeatsPage() {
  const [beats, setBeats] = useState<Beat[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newBeat, setNewBeat] = useState({
    title: '',
    producer: '',
    genre: 'ALL',
    price_mp3: '',
    price_wav: '',
    cover_url: '',
    audio_url: '',
    is_available: true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBeats()
  }, [])

  const fetchBeats = async () => {
    try {
      const res = await fetch('/api/beats')
      const data = await res.json()
      if (data.data) setBeats(data.data)
    } catch {}
    setLoading(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBeat.title.trim() || !newBeat.price_mp3) {
      setError('Title and MP3 price are required')
      return
    }
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...newBeat,
        price_mp3: Number(newBeat.price_mp3),
        price_wav: newBeat.price_wav ? Number(newBeat.price_wav) : null,
        is_available: newBeat.is_available,
      }
      const res = await fetch('/api/beats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Failed to create beat')
      if (result.beat) setBeats(prev => [result.beat, ...prev])
      setShowModal(false)
      setNewBeat({ title: '', producer: '', genre: 'ALL', price_mp3: '', price_wav: '', cover_url: '', audio_url: '', is_available: true })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this beat?')) return
    try {
      await fetch(`/api/beats/${id}`, { method: 'DELETE' })
      setBeats(prev => prev.filter(b => b.id !== id))
    } catch { alert('Failed to delete') }
  }

  return (
    <div style={{ color: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>Beats Management</h1>
        <button onClick={() => setShowModal(true)} style={{
          padding: '10px 20px', background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
          border: 'none', borderRadius: 12, color: '#fff', fontWeight: 700, cursor: 'pointer'
        }}>+ New Beat</button>
      </div>

      {loading ? (
        <p style={{ color: '#6a8aaa' }}>Loading beats...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {beats.map(beat => (
            <div key={beat.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden', padding: 16 }}>
              <div style={{ height: 140, background: '#0a1628', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {beat.cover_url ? <img src={beat.cover_url} alt={beat.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 36 }}>🎧</span>}
              </div>
              <h3 style={{ margin: '0 0 4px', color: '#fff' }}>{beat.title}</h3>
              <p style={{ margin: '0 0 8px', color: '#7da8ff' }}>{beat.producer || 'Unknown Producer'}</p>
              <p style={{ margin: 0, color: '#1a6fff' }}>MP3 ${beat.price_mp3}{beat.price_wav && ` / WAV $${beat.price_wav}`}</p>
              <button onClick={() => handleDelete(beat.id)} style={{ marginTop: 8, background: 'rgba(255,80,80,0.1)', border: '1px solid rgba(255,80,80,0.3)', color: '#ff8080', padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}>Delete</button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#09162a', border: '1px solid rgba(26,111,255,0.3)', borderRadius: 24, width: '100%', maxWidth: 560, padding: 32 }}>
            <h2 style={{ color: '#fff', marginBottom: 16 }}>Upload New Beat</h2>
            {error && <p style={{ color: '#ff8080' }}>{error}</p>}
            <form onSubmit={handleCreate} style={{ display: 'grid', gap: 14 }}>
              <label style={{ color: '#6a8aaa' }}>Title *</label>
              <input value={newBeat.title} onChange={e => setNewBeat({ ...newBeat, title: e.target.value })} required style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <label style={{ color: '#6a8aaa' }}>Producer</label>
              <input value={newBeat.producer} onChange={e => setNewBeat({ ...newBeat, producer: e.target.value })} style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <label style={{ color: '#6a8aaa' }}>Genre</label>
              <select value={newBeat.genre} onChange={e => setNewBeat({ ...newBeat, genre: e.target.value })} style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }}>
                <option value="ALL">ALL</option>
                <option value="AFROBEATS">AFROBEATS</option>
                <option value="HIP HOP">HIP HOP</option>
                <option value="R&B">R&B</option>
                <option value="DANCEHALL">DANCEHALL</option>
                <option value="POP">POP</option>
                <option value="GOSPEL">GOSPEL</option>
                <option value="TRAP">TRAP</option>
              </select>

              <label style={{ color: '#6a8aaa' }}>MP3 Price *</label>
              <input type="number" value={newBeat.price_mp3} onChange={e => setNewBeat({ ...newBeat, price_mp3: e.target.value })} required style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <label style={{ color: '#6a8aaa' }}>WAV Price (optional)</label>
              <input type="number" value={newBeat.price_wav} onChange={e => setNewBeat({ ...newBeat, price_wav: e.target.value })} style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <label style={{ color: '#6a8aaa' }}>Cover Image URL</label>
              <input value={newBeat.cover_url} onChange={e => setNewBeat({ ...newBeat, cover_url: e.target.value })} style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <label style={{ color: '#6a8aaa' }}>Audio File URL</label>
              <input value={newBeat.audio_url} onChange={e => setNewBeat({ ...newBeat, audio_url: e.target.value })} style={{ padding: '8px', background: '#050d1a', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 8, color: '#fff' }} />

              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: '10px', background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)', border: 'none', borderRadius: 8, color: '#fff' }}>{saving ? 'Saving...' : 'Save Beat'}</button>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
