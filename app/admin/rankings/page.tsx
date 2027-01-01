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
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'

interface Ranking {
  id: string
  artist_id: string
  artists?: { name?: string } | null
  song_title?: string
  cover_url?: string
  position: number
  genre?: string
  streams?: number
  weeks?: number
  trend?: string
  editor_note?: string
  published?: boolean
}

interface MusicSong {
  id: string
  title: string
  artist: string
  genre?: string
  cover_url?: string
  published?: boolean
  streaming_links?: Record<string, string>
}

interface PlatformBreakdown {
  platform: string
  label: string
  url: string
  streams: number | null
  status: 'fetched' | 'manual_needed' | 'error'
  note?: string
}

const RANK_POSITIONS = Array.from({ length: 20 }, (_, i) => i + 1)

export default function AdminRankingsPage() {
  const [rankings, setRankings] = useState<Ranking[]>([])
  const [songs, setSongs] = useState<MusicSong[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [saving, setSaving] = useState(false)

  // Selection-only form (no manual music creation inside Rankings)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedSongId, setSelectedSongId] = useState('')
  const [position, setPosition] = useState<number>(1)
  const [trend, setTrend] = useState('up')
  const [weeks, setWeeks] = useState(1)
  const [editorNote, setEditorNote] = useState('')
  const [published, setPublished] = useState(true)
  const [fallbackStreams, setFallbackStreams] = useState<number>(0)

  // Cumulative streams state
  const [fetchingStreams, setFetchingStreams] = useState(false)
  const [breakdown, setBreakdown] = useState<PlatformBreakdown[]>([])
  const [platformCounts, setPlatformCounts] = useState<Record<string, number>>({})

  const fetchStreamsForSong = async (song: MusicSong) => {
    setFetchingStreams(true)
    try {
      const res = await adminFetch<{ breakdown: PlatformBreakdown[]; autoTotal: number }>(
        '/api/rankings/fetch-streams',
        {
          method: 'POST',
          body: JSON.stringify({
            songId: song.id,
            streaming_links: song.streaming_links || {},
          }),
        }
      )
      const list = Array.isArray(res.breakdown) ? res.breakdown : []
      setBreakdown(list)
      const nextCounts: Record<string, number> = {}
      list.forEach((item) => {
        nextCounts[item.platform] = item.streams || 0
      })
      setPlatformCounts(nextCounts)
    } catch {
      setBreakdown([])
      setPlatformCounts({})
    } finally {
      setFetchingStreams(false)
    }
  }

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [rRes, sRes] = await Promise.all([
        adminFetch<{ data: Ranking[] }>('/api/rankings'),
        adminFetch<{ data: MusicSong[] }>('/api/songs'),
      ])
      const loadedRankings = Array.isArray(rRes.data) ? rRes.data : []
      const loadedSongs = Array.isArray(sRes.data) ? sRes.data : []
      setRankings(loadedRankings)
      setSongs(loadedSongs)
      if (!selectedSongId && loadedSongs.length > 0) {
        setSelectedSongId(loadedSongs[0].id)
        fetchStreamsForSong(loadedSongs[0])
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load rankings or music catalog.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const selectedSong = songs.find((s) => s.id === selectedSongId)

  const handleSelectSong = (songId: string) => {
    setSelectedSongId(songId)
    const found = songs.find((s) => s.id === songId)
    if (found) {
      fetchStreamsForSong(found)
    } else {
      setBreakdown([])
      setPlatformCounts({})
    }
  }

  const totalCumulativeStreams = useMemo(() => {
    const sum = Object.values(platformCounts).reduce((acc, val) => acc + (Number(val) || 0), 0)
    return sum > 0 ? sum : Number(fallbackStreams) || 0
  }, [platformCounts, fallbackStreams])

  const resetForm = () => {
    setEditingId(null)
    setPosition(1)
    setTrend('up')
    setWeeks(1)
    setEditorNote('')
    setPublished(true)
    setFallbackStreams(0)
  }

  const handleEditRanking = (r: Ranking) => {
    setEditingId(r.id)
    setPosition(Number(r.position) || 1)
    setTrend((r.trend || 'stable').toLowerCase())
    setWeeks(Number(r.weeks) || 1)
    setEditorNote(r.editor_note || '')
    setPublished(Boolean(r.published))
    setFallbackStreams(Number(r.streams) || 0)
    setError('')
    setStatusMsg('')

    const targetTitle = (r.song_title || '').trim().toLowerCase()
    const targetArtist = (r.artists?.name || '').trim().toLowerCase()
    const matchedSong =
      songs.find(
        (s) =>
          targetTitle &&
          s.title.trim().toLowerCase() === targetTitle &&
          (!targetArtist || s.artist.trim().toLowerCase() === targetArtist)
      ) ||
      songs.find((s) => targetTitle && s.title.trim().toLowerCase() === targetTitle) ||
      songs.find((s) => targetArtist && s.artist.trim().toLowerCase() === targetArtist)

    if (matchedSong) {
      setSelectedSongId(matchedSong.id)
      fetchStreamsForSong(matchedSong)
    } else {
      setBreakdown([])
      setPlatformCounts({})
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAssignRank = async (e: React.FormEvent) => {
    e.preventDefault()
    const editingEntry = editingId ? rankings.find((r) => r.id === editingId) : null
    if (!selectedSong && !editingEntry) {
      setError('Please select a track from the Music page first.')
      return
    }
    setSaving(true)
    setError('')
    setStatusMsg('')

    try {
      const payload = {
        artist_name: selectedSong?.artist || editingEntry?.artists?.name || 'Unknown Artist',
        song_title: selectedSong?.title || editingEntry?.song_title || '',
        cover_url: selectedSong?.cover_url || editingEntry?.cover_url || '',
        position: Number(position) || 1,
        genre: (selectedSong?.genre || editingEntry?.genre || 'AFROBEATS').toUpperCase(),
        streams: totalCumulativeStreams,
        weeks: Number(weeks) || 1,
        trend,
        editor_note: editorNote.trim(),
        published,
      }

      if (editingId) {
        const occupant = rankings.find(
          (r) => r.id !== editingId && Number(r.position) === Number(position)
        )
        if (occupant && editingEntry) {
          await adminFetch(`/api/rankings/${occupant.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ position: Number(editingEntry.position) }),
          })
        }
        await adminFetch(`/api/rankings/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setStatusMsg(
          `Updated Rank #${position}: "${payload.song_title || payload.artist_name}" (${totalCumulativeStreams.toLocaleString()} streams).`
        )
        resetForm()
      } else {
        const existingAtPosition = rankings.find((r) => Number(r.position) === Number(position))
        if (existingAtPosition) {
          await adminFetch(`/api/rankings/${existingAtPosition.id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload),
          })
          setStatusMsg(
            `"${payload.song_title}" is now Rank #${position} with ${totalCumulativeStreams.toLocaleString()} cumulative streams!`
          )
        } else {
          await adminFetch('/api/rankings', {
            method: 'POST',
            body: JSON.stringify(payload),
          })
          setStatusMsg(
            `"${payload.song_title}" added at Rank #${position} with ${totalCumulativeStreams.toLocaleString()} cumulative streams!`
          )
        }
        setEditorNote('')
      }

      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to save ranking.')
    } finally {
      setSaving(false)
    }
  }

  const handleQuickPositionChange = async (r: Ranking, nextPosition: number) => {
    setError('')
    setStatusMsg('')
    try {
      const occupant = rankings.find(
        (other) => other.id !== r.id && Number(other.position) === nextPosition
      )
      if (occupant) {
        await adminFetch(`/api/rankings/${occupant.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ position: Number(r.position) }),
        })
      }
      await adminFetch(`/api/rankings/${r.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ position: nextPosition }),
      })
      setStatusMsg(`Moved "${r.song_title || r.artists?.name}" to Rank #${nextPosition}.`)
      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to update rank position.')
    }
  }

  const togglePublished = async (r: Ranking) => {
    try {
      await adminFetch(`/api/rankings/${r.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !r.published }),
      })
      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to update status.')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this track from the Rankings chart? (It will remain on /music.)')) return
    try {
      await adminFetch(`/api/rankings/${id}`, { method: 'DELETE' })
      setStatusMsg('Removed from Rankings chart.')
      await loadData()
    } catch (err: any) {
      setError(err.message || 'Failed to remove ranking.')
    }
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Top Rankings &amp; Charts</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Select tracks from your Music page, auto-cumulate streams from their streaming links, and assign Rank #1 – #20.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/admin/music" style={{ ...btnSecondary, textDecoration: 'none' }}>
            + Add Tracks in Music
          </Link>
          <Link href="/rankings" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View /rankings ↗
          </Link>
        </div>
      </div>

      {/* Assign Track from Music Page */}
      <form onSubmit={handleAssignRank} style={{ ...cardStyle, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
              {editingId ? `Edit Ranking Entry (Rank #${position})` : 'Select Music from Music Page to Rank'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: ADMIN_THEME.textMuted }}>
              New songs are submitted in{' '}
              <Link href="/admin/music" style={{ color: '#60a5fa', textDecoration: 'underline' }}>
                Music &amp; Songs
              </Link>
              . Streams are automatically cumulated from the track&apos;s attached streaming links.
            </p>
          </div>
          {editingId && (
            <button type="button" onClick={resetForm} style={btnSecondary}>
              Cancel Edit
            </button>
          )}
        </div>

        {songs.length === 0 && !loading ? (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'rgba(245, 158, 11, 0.1)',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#fcd34d',
              fontSize: 13,
            }}
          >
            No songs found on your Music page yet.{' '}
            <Link href="/admin/music" style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline' }}>
              Go to Music &amp; Songs to add tracks first →
            </Link>
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 12,
              }}
            >
              <div>
                <label style={labelStyle}>Rank Position (#1 – #20) *</label>
                <select
                  value={position}
                  onChange={(e) => setPosition(Number(e.target.value))}
                  style={inputStyle}
                >
                  {RANK_POSITIONS.map((pos) => (
                    <option key={pos} value={pos} style={{ background: '#071326' }}>
                      Rank #{pos}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={labelStyle}>Select Track from Music Page *</label>
                <select
                  value={selectedSongId}
                  onChange={(e) => handleSelectSong(e.target.value)}
                  style={inputStyle}
                  required
                >
                  {songs.map((song, idx) => (
                    <option key={song.id} value={song.id} style={{ background: '#071326' }}>
                      {idx + 1}. {song.title} — {song.artist} ({song.genre || 'AFROBEATS'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Chart Trend</label>
                <select
                  value={trend}
                  onChange={(e) => setTrend(e.target.value)}
                  style={inputStyle}
                >
                  <option value="up" style={{ background: '#071326' }}>▲ UP</option>
                  <option value="new" style={{ background: '#071326' }}>★ NEW</option>
                  <option value="stable" style={{ background: '#071326' }}>● STEADY</option>
                  <option value="down" style={{ background: '#071326' }}>▼ DOWN</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Weeks on Chart</label>
                <input
                  type="number"
                  min={1}
                  value={weeks}
                  onChange={(e) => setWeeks(Number(e.target.value) || 1)}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Automatic Stream Cumulator Box */}
            {selectedSong && (
              <div
                style={{
                  padding: 16,
                  borderRadius: 14,
                  background: 'rgba(16, 185, 129, 0.06)',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
                  display: 'grid',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#34d399', letterSpacing: 1 }}>
                      CUMULATIVE STREAMS FROM LINKED PLATFORMS
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', marginTop: 2 }}>
                      {totalCumulativeStreams.toLocaleString()} total streams
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={fetchingStreams}
                    onClick={() => fetchStreamsForSong(selectedSong)}
                    style={btnSecondary}
                  >
                    {fetchingStreams ? 'Fetching Streams...' : '⚡ Auto-Fetch & Cumulate'}
                  </button>
                </div>

                {fetchingStreams ? (
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                    Checking attached streaming links for public play counts...
                  </div>
                ) : breakdown.length === 0 ? (
                  <div style={{ fontSize: 12, color: '#fcd34d' }}>
                    This song has no streaming links attached yet. Add Spotify, Audiomack, Boomplay,
                    or YouTube links in{' '}
                    <Link href="/admin/music" style={{ color: '#fff', textDecoration: 'underline' }}>
                      Music &amp; Songs
                    </Link>
                    .
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 10,
                    }}
                  >
                    {breakdown.map((item) => (
                      <div
                        key={item.platform}
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          background: 'rgba(5, 13, 26, 0.7)',
                          border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                          display: 'grid',
                          gap: 6,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontSize: 12, fontWeight: 700, color: '#93c5fd', textDecoration: 'none' }}
                          >
                            {item.label} ↗
                          </a>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              padding: '2px 7px',
                              borderRadius: 999,
                              background:
                                item.status === 'fetched'
                                  ? 'rgba(34,197,94,0.16)'
                                  : 'rgba(245,158,11,0.16)',
                              color: item.status === 'fetched' ? '#4ade80' : '#fbbf24',
                            }}
                          >
                            {item.status === 'fetched' ? 'AUTO-FETCHED' : 'ENTER COUNT'}
                          </span>
                        </div>
                        <input
                          type="number"
                          min={0}
                          value={platformCounts[item.platform] ?? 0}
                          onChange={(e) =>
                            setPlatformCounts((prev) => ({
                              ...prev,
                              [item.platform]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          style={inputStyle}
                        />
                        {item.note && item.status !== 'fetched' && (
                          <div style={{ fontSize: 10, color: ADMIN_THEME.textMuted }}>
                            {item.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <label style={labelStyle}>Editor Note (Optional)</label>
              <input
                value={editorNote}
                onChange={(e) => setEditorNote(e.target.value)}
                placeholder="e.g. #1 trending across Freetown clubs this week..."
                style={inputStyle}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                Published on /rankings
              </label>
              <button type="submit" disabled={saving || (!selectedSong && !editingId)} style={btnPrimary}>
                {saving
                  ? 'Saving...'
                  : editingId
                  ? `Update Rank #${position} (${totalCumulativeStreams.toLocaleString()} streams)`
                  : `Set as Rank #${position} (${totalCumulativeStreams.toLocaleString()} streams)`}
              </button>
            </div>
          </>
        )}

        {statusMsg && <div style={{ color: '#6ee7b7', fontSize: 13 }}>{statusMsg}</div>}
        {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}
      </form>

      {/* Current Rankings Chart */}
      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
          Current Top Rankings ({rankings.length})
        </h2>

        {loading ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>Loading chart...</div>
        ) : rankings.length === 0 ? (
          <div style={{ color: ADMIN_THEME.textMuted, fontSize: 13 }}>
            No tracks ranked yet. Select a track above and set it as Rank #1.
          </div>
        ) : (
          rankings.map((r) => (
            <div
              key={r.id}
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
                    minWidth: 36,
                    height: 36,
                    borderRadius: 10,
                    background:
                      Number(r.position) === 1
                        ? 'rgba(251, 191, 36, 0.2)'
                        : 'rgba(26, 111, 255, 0.16)',
                    border:
                      Number(r.position) === 1
                        ? '1px solid rgba(251, 191, 36, 0.45)'
                        : '1px solid rgba(26, 111, 255, 0.3)',
                    color: Number(r.position) === 1 ? '#fbbf24' : '#60a5fa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 13,
                  }}
                >
                  #{r.position}
                </span>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: 'rgba(26,111,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {r.cover_url ? (
                    <img
                      src={r.cover_url}
                      alt={r.song_title || 'Cover'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    '🎵'
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {r.song_title || r.artists?.name || 'Untitled Track'}
                  </div>
                  <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                    {r.artists?.name || 'Unknown Artist'} • {r.genre || 'AFROBEATS'} •{' '}
                    <strong style={{ color: '#34d399' }}>
                      {(Number(r.streams) || 0).toLocaleString()} streams
                    </strong>{' '}
                    • {(r.trend || 'stable').toUpperCase()} • {r.weeks || 1} wk
                    {Number(r.weeks || 1) === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <select
                  aria-label={`Change rank for ${r.song_title || r.id}`}
                  value={r.position}
                  onChange={(e) => handleQuickPositionChange(r, Number(e.target.value))}
                  style={{
                    ...inputStyle,
                    width: 'auto',
                    minWidth: 105,
                    padding: '7px 10px',
                    fontSize: 12,
                  }}
                >
                  {RANK_POSITIONS.map((pos) => (
                    <option key={pos} value={pos} style={{ background: '#071326' }}>
                      Rank #{pos}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleEditRanking(r)}
                  style={btnSecondary}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublished(r)}
                  style={{
                    ...btnSecondary,
                    color: r.published ? '#6ee7b7' : '#fcd34d',
                  }}
                >
                  {r.published ? 'Published' : 'Draft'}
                </button>
                <button type="button" onClick={() => handleDelete(r.id)} style={btnDanger}>
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
