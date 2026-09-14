'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import Link from 'next/link'

interface Song {
  id: string
  title: string
  artist: string
  genre: string
  duration: string
  plays: number
  new_release: boolean
  hot: boolean
  published: boolean
  audio_url?: string
  cover_url?: string
  created_at: string
  updated_at: string
}

const GENRE_OPTIONS = [
  'AFROBEATS',
  'HIP-HOP',
  'R&B',
  'AFRO-FUSION',
  'REGGAE',
  'POP',
  'DANCEHALL',
  'TRAP',
  'GOSPEL',
]

const SAMPLE_COVERS = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&auto=format&fit=crop',
]

export default function AdminMusicPage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSong, setEditingSong] = useState<Song | null>(null)
  const [saving, setSaving] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    genre: 'AFROBEATS',
    duration: '3:30',
    plays: '0',
    audio_url: '',
    cover_url: '',
    new_release: true,
    hot: false,
    published: true,
  })

  // Fetch songs
  const fetchSongs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/songs')
      const json = await res.json()
      if (json.data) {
        setSongs(json.data)
      }
    } catch (err) {
      console.error('Failed to fetch songs:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSongs()
  }, [fetchSongs])

  // Get Auth Token for API calls
  const getAuthHeaders = async () => {
    try {
      const { data } = await supabase.auth.getSession()
      const token = data?.session?.access_token || 'dev-token'
      return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      }
    } catch {
      return {
        'Content-Type': 'application/json',
        Authorization: 'Bearer dev-token',
      }
    }
  }

  // Open Modal for New or Edit
  const handleOpenModal = (song?: Song) => {
    setNotification(null)
    if (song) {
      setEditingSong(song)
      setFormData({
        title: song.title || '',
        artist: song.artist || '',
        genre: song.genre || 'AFROBEATS',
        duration: String(song.duration || '3:30'),
        plays: String(song.plays || 0),
        audio_url: song.audio_url || '',
        cover_url: song.cover_url || '',
        new_release: Boolean(song.new_release),
        hot: Boolean(song.hot),
        published: Boolean(song.published),
      })
    } else {
      setEditingSong(null)
      setFormData({
        title: '',
        artist: '',
        genre: 'AFROBEATS',
        duration: '3:30',
        plays: '0',
        audio_url: '',
        cover_url: SAMPLE_COVERS[Math.floor(Math.random() * SAMPLE_COVERS.length)],
        new_release: true,
        hot: false,
        published: true,
      })
    }
    setIsModalOpen(true)
  }

  // Submit Form (Create / Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.artist.trim()) {
      setNotification({ type: 'error', message: 'Song title and artist name are required.' })
      return
    }

    setSaving(true)
    setNotification(null)

    try {
      const headers = await getAuthHeaders()
      const payload = {
        title: formData.title.trim(),
        artist: formData.artist.trim(),
        genre: formData.genre,
        duration: formData.duration || '3:30',
        plays: Number(formData.plays) || 0,
        audio_url: formData.audio_url.trim() || null,
        cover_url: formData.cover_url.trim() || null,
        new_release: formData.new_release,
        hot: formData.hot,
        published: formData.published,
      }

      const method = editingSong ? 'PATCH' : 'POST'
      const url = editingSong ? `/api/songs/${editingSong.id}` : '/api/songs'

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || 'Failed to save song.')
      }

      setNotification({
        type: 'success',
        message: editingSong ? 'Song updated successfully!' : 'New song posted successfully!',
      })

      setTimeout(() => {
        setIsModalOpen(false)
        fetchSongs()
      }, 900)
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'An error occurred while saving.' })
    } finally {
      setSaving(false)
    }
  }

  // Quick Toggle Published Status
  const handleTogglePublish = async (song: Song) => {
    try {
      const headers = await getAuthHeaders()
      const updatedStatus = !song.published
      const res = await fetch(`/api/songs/${song.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ published: updatedStatus }),
      })
      if (res.ok) {
        setSongs(prev => prev.map(s => s.id === song.id ? { ...s, published: updatedStatus } : s))
      }
    } catch (err) {
      console.error('Failed to toggle publish:', err)
    }
  }

  // Quick Toggle Hot Track Status
  const handleToggleHot = async (song: Song) => {
    try {
      const headers = await getAuthHeaders()
      const updatedHot = !song.hot
      const res = await fetch(`/api/songs/${song.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ hot: updatedHot }),
      })
      if (res.ok) {
        setSongs(prev => prev.map(s => s.id === song.id ? { ...s, hot: updatedHot } : s))
      }
    } catch (err) {
      console.error('Failed to toggle hot track:', err)
    }
  }

  // Delete Song
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/songs/${id}`, {
        method: 'DELETE',
        headers,
      })
      if (res.ok) {
        setSongs(prev => prev.filter(s => s.id !== id))
      } else {
        alert('Failed to delete song.')
      }
    } catch {
      alert('Error deleting song.')
    }
  }

  // Filtering songs
  const filteredSongs = songs.filter(song => {
    const matchesSearch =
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesGenre = selectedGenre === 'ALL' || song.genre?.toUpperCase() === selectedGenre
    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'published'
        ? song.published
        : !song.published
    return matchesSearch && matchesGenre && matchesStatus
  })

  // Quick stats
  const totalSongs = songs.length
  const publishedCount = songs.filter(s => s.published).length
  const hotCount = songs.filter(s => s.hot).length
  const newCount = songs.filter(s => s.new_release).length

  return (
    <div style={{ display: 'grid', gap: 28 }}>
      <style>{`
        .admin-music-btn {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .admin-music-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 18px rgba(26,111,255,0.35);
        }
        .song-card-row {
          transition: all 0.15s ease;
        }
        .song-card-row:hover {
          background: rgba(26,111,255,0.06) !important;
        }
        .filter-tab {
          transition: all 0.15s ease;
          cursor: pointer;
        }
        .filter-tab:hover {
          color: #fff !important;
        }
      `}</style>

      {/* Header & Main Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ fontSize: 12, color: '#1a6fff', letterSpacing: 2, fontWeight: 700, marginBottom: 4 }}>
            CONTENT MANAGER
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#fff', margin: 0 }}>
            Music Management
          </h1>
          <p style={{ fontSize: 14, color: '#8fa4cc', marginTop: 6, marginBottom: 0 }}>
            Post new music releases, manage track details, toggle publication status, and control site features.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link
            href="/music"
            target="_blank"
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '12px 20px', borderRadius: 14,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#9db4d8', fontSize: 13, fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Preview Site Music ↗
          </Link>
          <button
            onClick={() => handleOpenModal()}
            className="admin-music-btn"
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 24px', borderRadius: 14, border: 'none',
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              color: '#fff', fontSize: 14, fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            <span style={{ fontSize: 18 }}>+</span> Post New Song
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 18, padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: '#7da8ff', fontWeight: 700, letterSpacing: 1 }}>TOTAL TRACKS</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', marginTop: 6 }}>{totalSongs}</div>
          <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>In database</div>
        </div>

        <div style={{ background: 'rgba(38,255,111,0.04)', border: '1px solid rgba(38,255,111,0.15)', borderRadius: 18, padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: '#26ff6f', fontWeight: 700, letterSpacing: 1 }}>LIVE PUBLISHED</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#26ff6f', marginTop: 6 }}>{publishedCount}</div>
          <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>Visible on site</div>
        </div>

        <div style={{ background: 'rgba(255,96,96,0.04)', border: '1px solid rgba(255,96,96,0.15)', borderRadius: 18, padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: '#ff7070', fontWeight: 700, letterSpacing: 1 }}>HOT TRACKS 🔥</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#ff7070', marginTop: 6 }}>{hotCount}</div>
          <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>Featured as hot</div>
        </div>

        <div style={{ background: 'rgba(26,111,255,0.04)', border: '1px solid rgba(26,111,255,0.15)', borderRadius: 18, padding: '20px 24px' }}>
          <div style={{ fontSize: 11, color: '#7ab0ff', fontWeight: 700, letterSpacing: 1 }}>NEW RELEASES</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#7ab0ff', marginTop: 6 }}>{newCount}</div>
          <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>Marked new</div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div style={{
        background: '#071224',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 20,
        padding: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          {/* Search Box */}
          <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
            <span style={{ position: 'absolute', left: 14, top: 12, color: '#4a6a8a', fontSize: 14 }}>🔍</span>
            <input
              type="text"
              placeholder="Search by song title or artist..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px 10px 40px',
                background: '#0a1a33',
                border: '1px solid rgba(26,111,255,0.2)',
                borderRadius: 12,
                color: '#fff',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', padding: 4, borderRadius: 12, gap: 4 }}>
            {(['all', 'published', 'draft'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: 'none',
                  background: statusFilter === tab ? '#1a6fff' : 'transparent',
                  color: statusFilter === tab ? '#fff' : '#6a8aaa',
                  fontWeight: statusFilter === tab ? 700 : 500,
                  fontSize: 12,
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                }}
              >
                {tab === 'all' ? 'All Songs' : tab === 'published' ? 'Published' : 'Drafts'}
              </button>
            ))}
          </div>
        </div>

        {/* Genre Pill Filters */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#4a6a8a', fontWeight: 700, letterSpacing: 1, marginRight: 4 }}>GENRES:</span>
          {['ALL', ...GENRE_OPTIONS].map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              style={{
                padding: '6px 14px',
                borderRadius: 100,
                border: selectedGenre === genre ? '1px solid #1a6fff' : '1px solid rgba(255,255,255,0.08)',
                background: selectedGenre === genre ? 'rgba(26,111,255,0.25)' : 'rgba(255,255,255,0.02)',
                color: selectedGenre === genre ? '#fff' : '#7a92b8',
                fontSize: 11,
                fontWeight: selectedGenre === genre ? 700 : 500,
                cursor: 'pointer',
              }}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Songs Table */}
      <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', background: '#061022' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '80px 2fr 1.2fr 1fr 100px 100px 160px',
          background: 'rgba(255,255,255,0.03)',
          padding: '16px 24px',
          color: '#7da8ff',
          fontSize: 11,
          letterSpacing: 1.5,
          fontWeight: 800,
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <span>COVER</span>
          <span>SONG & ARTIST</span>
          <span>GENRE</span>
          <span>PLAYS / TIME</span>
          <span>TAGS</span>
          <span>STATUS</span>
          <span style={{ textAlign: 'right' }}>ACTIONS</span>
        </div>

        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6a8aaa' }}>
            <div style={{ fontSize: 24, marginBottom: 12 }}>🎵</div>
            Loading music library...
          </div>
        ) : filteredSongs.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#6a8aaa' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🎧</div>
            No songs found matching your criteria.
            <div style={{ marginTop: 16 }}>
              <button
                onClick={() => handleOpenModal()}
                style={{
                  padding: '10px 20px', borderRadius: 10,
                  background: '#1a6fff', color: '#fff', border: 'none',
                  fontWeight: 700, fontSize: 13, cursor: 'pointer',
                }}
              >
                + Post A Song Now
              </button>
            </div>
          </div>
        ) : (
          filteredSongs.map(song => (
            <div
              key={song.id}
              className="song-card-row"
              style={{
                display: 'grid',
                gridTemplateColumns: '80px 2fr 1.2fr 1fr 100px 100px 160px',
                padding: '16px 24px',
                alignItems: 'center',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                background: !song.published ? 'rgba(255, 214, 0, 0.02)' : 'transparent',
              }}
            >
              {/* Cover Art */}
              <div>
                <div style={{
                  width: 48, height: 48, borderRadius: 10, overflow: 'hidden',
                  background: 'linear-gradient(135deg, #1a6fff33, #0a3d9e66)',
                  border: '1px solid rgba(26,111,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {song.cover_url ? (
                    <img src={song.cover_url} alt={song.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 20 }}>🎵</span>
                  )}
                </div>
              </div>

              {/* Title & Artist */}
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {song.title}
                </div>
                <div style={{ color: '#7a92b8', fontSize: 12, marginTop: 2 }}>
                  {song.artist}
                </div>
              </div>

              {/* Genre */}
              <div>
                <span style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: 'rgba(26,111,255,0.12)',
                  border: '1px solid rgba(26,111,255,0.2)',
                  color: '#7ab0ff',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                }}>
                  {song.genre}
                </span>
              </div>

              {/* Plays & Duration */}
              <div>
                <div style={{ color: '#e0e8ff', fontSize: 13, fontWeight: 700 }}>
                  {song.plays?.toLocaleString() || 0} <span style={{ fontSize: 10, color: '#6a8aaa', fontWeight: 500 }}>plays</span>
                </div>
                <div style={{ color: '#6a8aaa', fontSize: 11, marginTop: 2 }}>
                  {song.duration || '3:30'}
                </div>
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                {song.new_release && (
                  <span style={{
                    padding: '2px 6px', borderRadius: 4,
                    background: 'rgba(38,255,111,0.15)', color: '#26ff6f',
                    fontSize: 9, fontWeight: 800, letterSpacing: 0.5,
                  }}>NEW</span>
                )}
                {song.hot ? (
                  <button
                    onClick={() => handleToggleHot(song)}
                    title="Click to remove hot status"
                    style={{
                      padding: '2px 6px', borderRadius: 4, border: 'none',
                      background: 'rgba(255,80,80,0.2)', color: '#ff6060',
                      fontSize: 9, fontWeight: 800, cursor: 'pointer',
                    }}
                  >HOT 🔥</button>
                ) : (
                  <button
                    onClick={() => handleToggleHot(song)}
                    title="Click to make hot track"
                    style={{
                      padding: '2px 6px', borderRadius: 4, border: '1px dashed rgba(255,255,255,0.15)',
                      background: 'transparent', color: '#6a8aaa',
                      fontSize: 9, cursor: 'pointer',
                    }}
                  >+ HOT</button>
                )}
              </div>

              {/* Status */}
              <div>
                <button
                  onClick={() => handleTogglePublish(song)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 20,
                    border: song.published ? '1px solid rgba(38,255,111,0.3)' : '1px solid rgba(255,214,0,0.3)',
                    background: song.published ? 'rgba(38,255,111,0.12)' : 'rgba(255,214,0,0.12)',
                    color: song.published ? '#26ff6f' : '#ffe06a',
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {song.published ? '● Live' : '○ Draft'}
                </button>
              </div>

              {/* Actions */}
              <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  onClick={() => handleOpenModal(song)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: 'rgba(26,111,255,0.15)',
                    border: '1px solid rgba(26,111,255,0.3)',
                    color: '#7ab0ff',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(song.id, song.title)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,80,80,0.12)',
                    border: '1px solid rgba(255,80,80,0.3)',
                    color: '#ff8080',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for Creating / Editing Song */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(3, 8, 18, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20,
        }}>
          <div style={{
            background: 'linear-gradient(145deg, #09172c, #050e1c)',
            border: '1px solid rgba(26,111,255,0.3)',
            borderRadius: 24,
            width: '100%', maxWidth: 640,
            maxHeight: '90vh', overflowY: 'auto',
            padding: 32,
            boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
          }}>

            {/* Modal Title */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: 0 }}>
                  {editingSong ? 'Edit Song Content' : 'Post New Music Track'}
                </h2>
                <p style={{ fontSize: 13, color: '#6a8aaa', margin: '4px 0 0' }}>
                  {editingSong ? 'Modify track details and update website release.' : 'Fill in track details to post live on Zero Entertainment.'}
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff', borderRadius: '50%',
                  width: 32, height: 32, cursor: 'pointer', fontSize: 16,
                  display: 'grid', placeItems: 'center',
                }}
              >
                ✕
              </button>
            </div>

            {/* Notification Alert */}
            {notification && (
              <div style={{
                padding: '12px 16px', borderRadius: 12, marginBottom: 20,
                fontSize: 13, fontWeight: 600,
                background: notification.type === 'success' ? 'rgba(38,255,111,0.15)' : 'rgba(255,80,80,0.15)',
                border: notification.type === 'success' ? '1px solid rgba(38,255,111,0.3)' : '1px solid rgba(255,80,80,0.3)',
                color: notification.type === 'success' ? '#26ff6f' : '#ff8080',
              }}>
                {notification.message}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
              {/* Song Title & Artist */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                    SONG TITLE *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Bebe"
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 14, outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                    ARTIST NAME *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Woody Astarte"
                    value={formData.artist}
                    onChange={e => setFormData({ ...formData, artist: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 14, outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Genre & Duration & Plays */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                    GENRE
                  </label>
                  <select
                    value={formData.genre}
                    onChange={e => setFormData({ ...formData, genre: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 14, outline: 'none',
                    }}
                  >
                    {GENRE_OPTIONS.map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                    DURATION
                  </label>
                  <input
                    type="text"
                    placeholder="3:30"
                    value={formData.duration}
                    onChange={e => setFormData({ ...formData, duration: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 14, outline: 'none',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                    INITIAL PLAYS
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={formData.plays}
                    onChange={e => setFormData({ ...formData, plays: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 14, outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Cover Art URL with Preview */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                  COVER ART URL
                </label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={formData.cover_url}
                    onChange={e => setFormData({ ...formData, cover_url: e.target.value })}
                    style={{
                      flex: 1, padding: '12px 14px', borderRadius: 10,
                      background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                      color: '#fff', fontSize: 13, outline: 'none',
                    }}
                  />
                  {formData.cover_url && (
                    <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.2)' }}>
                      <img src={formData.cover_url} alt="Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                </div>
              </div>

              {/* Audio Stream URL */}
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#8fa4cc', marginBottom: 6 }}>
                  AUDIO STREAM / FILE URL (MP3)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/audio/song.mp3"
                  value={formData.audio_url}
                  onChange={e => setFormData({ ...formData, audio_url: e.target.value })}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: 10,
                    background: '#050d1a', border: '1px solid rgba(26,111,255,0.25)',
                    color: '#fff', fontSize: 13, outline: 'none',
                  }}
                />
                {formData.audio_url && (
                  <div style={{ marginTop: 8 }}>
                    <audio controls src={formData.audio_url} style={{ width: '100%', height: 36 }} />
                  </div>
                )}
              </div>

              {/* Status & Options Checkboxes */}
              <div style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 14,
                padding: '16px 20px',
                display: 'flex',
                gap: 24,
                flexWrap: 'wrap',
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={e => setFormData({ ...formData, published: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#1a6fff' }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Publish Immediately</div>
                    <div style={{ fontSize: 11, color: '#6a8aaa' }}>Make live on public Music page</div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.new_release}
                    onChange={e => setFormData({ ...formData, new_release: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#1a6fff' }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#26ff6f' }}>New Release Tag</div>
                    <div style={{ fontSize: 11, color: '#6a8aaa' }}>Show NEW tag</div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.hot}
                    onChange={e => setFormData({ ...formData, hot: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#1a6fff' }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#ff6060' }}>Hot Track 🔥</div>
                    <div style={{ fontSize: 11, color: '#6a8aaa' }}>Mark as hot trending</div>
                  </div>
                </label>
              </div>

              {/* Form Buttons */}
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    flex: 2, padding: '14px', borderRadius: 12, border: 'none',
                    background: saving ? 'rgba(26,111,255,0.5)' : 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    color: '#fff', fontSize: 15, fontWeight: 800,
                    cursor: saving ? 'not-allowed' : 'pointer',
                  }}
                >
                  {saving ? 'Saving Track...' : editingSong ? 'Update Song' : 'Post Music Track'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    flex: 1, padding: '14px', borderRadius: 12,
                    background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#8fa4cc', fontSize: 14, fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  )
}
