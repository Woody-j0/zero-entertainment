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
import type { FootballHubData, LineupPlayer, SLPLClub } from '../../lib/footballTypes'

interface SportsPost {
  id: string
  title: string
  category?: string
  excerpt?: string
  content?: string
  author?: string
  image_url?: string
  published?: boolean
}

type AdminTab = 'national' | 'clubs' | 'news'

const POSITIONS: LineupPlayer['position'][] = ['GK', 'DF', 'MF', 'FW']

const emptySports = {
  title: '',
  category: 'FOOTBALL',
  author: 'Zero Sports',
  image_url: '',
  excerpt: '',
  content: '',
  published: true,
}

export default function AdminSportsPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('national')

  // Football Hub state (Leone Stars + 20 SLPL Clubs)
  const [hub, setHub] = useState<FootballHubData | null>(null)
  const [hubLoading, setHubLoading] = useState(true)
  const [hubSaving, setHubSaving] = useState(false)
  const [selectedClubId, setSelectedClubId] = useState<string>('')
  const [uploadingBadge, setUploadingBadge] = useState(false)

  // Football News state
  const [posts, setPosts] = useState<SportsPost[]>([])
  const [newsLoading, setNewsLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptySports)
  const [newsSaving, setNewsSaving] = useState(false)

  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const loadHub = async () => {
    setHubLoading(true)
    try {
      const res = await adminFetch<{ data: FootballHubData }>('/api/football')
      if (res.data) {
        setHub(res.data)
        if (!selectedClubId && res.data.clubs.length > 0) {
          setSelectedClubId(res.data.clubs[0].id)
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load Football Hub data.')
    } finally {
      setHubLoading(false)
    }
  }

  const loadNews = async () => {
    setNewsLoading(true)
    try {
      const res = await adminFetch<{ data: SportsPost[] }>('/api/sports')
      setPosts(Array.isArray(res.data) ? res.data : [])
    } catch (err: any) {
      setError(err.message || 'Failed to load football news.')
    } finally {
      setNewsLoading(false)
    }
  }

  useEffect(() => {
    loadHub()
    loadNews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveHub = async (updatedHub: FootballHubData, successMessage: string) => {
    setHubSaving(true)
    setError('')
    setStatusMsg('')
    try {
      const res = await adminFetch<{ data: FootballHubData }>('/api/football', {
        method: 'PUT',
        body: JSON.stringify(updatedHub),
      })
      if (res.data) {
        setHub(res.data)
      }
      setStatusMsg(successMessage)
    } catch (err: any) {
      setError(err.message || 'Failed to save Football Hub.')
    } finally {
      setHubSaving(false)
    }
  }

  // National Team handlers
  const updateNationalField = (field: keyof FootballHubData['nationalTeam'], value: string) => {
    if (!hub) return
    setHub({
      ...hub,
      nationalTeam: {
        ...hub.nationalTeam,
        [field]: value,
      },
    })
  }

  const updateNationalPlayer = (index: number, field: keyof LineupPlayer, value: string | number) => {
    if (!hub) return
    const nextXI = hub.nationalTeam.startingXI.map((player, idx) =>
      idx === index ? { ...player, [field]: value } : player
    )
    setHub({
      ...hub,
      nationalTeam: {
        ...hub.nationalTeam,
        startingXI: nextXI,
      },
    })
  }

  // SLPL Club handlers
  const selectedClub: SLPLClub | undefined = hub?.clubs.find((c) => c.id === selectedClubId)

  const updateClub = (clubId: string, updater: (club: SLPLClub) => SLPLClub) => {
    if (!hub) return
    setHub({
      ...hub,
      clubs: hub.clubs.map((c) => (c.id === clubId ? updater(c) : c)),
    })
  }

  const handleDeleteClub = async (club: SLPLClub) => {
    if (!hub) return
    if (!confirm(`Remove "${club.name}" from the SLPL clubs list?`)) return
    const remaining = hub.clubs.filter((c) => c.id !== club.id)
    const updatedHub: FootballHubData = { ...hub, clubs: remaining }
    setHub(updatedHub)
    if (selectedClubId === club.id) {
      setSelectedClubId(remaining[0]?.id || '')
    }
    await saveHub(updatedHub, `${club.name} removed from SLPL clubs (${remaining.length} clubs remaining).`)
  }

  const updateClubPlayer = (
    clubId: string,
    index: number,
    field: keyof LineupPlayer,
    value: string | number
  ) => {
    updateClub(clubId, (club) => ({
      ...club,
      startingXI: club.startingXI.map((p, idx) => (idx === index ? { ...p, [field]: value } : p)),
    }))
  }

  const handleBadgeUpload = async (clubId: string, file: File) => {
    setUploadingBadge(true)
    setError('')
    setStatusMsg('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const token = getAdminToken()
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      })
      const json = await res.json()
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Failed to upload club badge.')
      }
      updateClub(clubId, (club) => ({ ...club, badge_url: json.url }))
      setStatusMsg('Badge uploaded. Click "Save Club Changes" to publish.')
    } catch (err: any) {
      setError(err.message || 'Badge upload failed.')
    } finally {
      setUploadingBadge(false)
    }
  }

  // Football News handlers
  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setNewsSaving(true)
    setError('')
    setStatusMsg('')
    try {
      const payload = { ...form, category: 'FOOTBALL' }
      if (editingId) {
        await adminFetch(`/api/sports/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setStatusMsg('Football news post updated.')
      } else {
        await adminFetch('/api/sports', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setStatusMsg('Football news post published.')
      }
      setEditingId(null)
      setForm(emptySports)
      await loadNews()
    } catch (err: any) {
      setError(err.message || 'Failed to save football post.')
    } finally {
      setNewsSaving(false)
    }
  }

  const handleEditNews = (p: SportsPost) => {
    setEditingId(p.id)
    setForm({
      title: p.title || '',
      category: 'FOOTBALL',
      author: p.author || 'Zero Sports',
      image_url: p.image_url || '',
      excerpt: p.excerpt || '',
      content: p.content || '',
      published: p.published !== false,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteNews = async (id: string) => {
    if (!confirm('Delete this football news post?')) return
    try {
      await adminFetch(`/api/sports/${id}`, { method: 'DELETE' })
      setStatusMsg('Football post deleted.')
      await loadNews()
    } catch (err: any) {
      setError(err.message || 'Failed to delete post.')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 4px' }}>
            Sierra Leone Football Hub
          </h1>
          <p style={{ margin: 0, color: ADMIN_THEME.textMuted, fontSize: '13px' }}>
            Manage the Leone Stars Starting XI, Sierra Leone Premier League clubs &amp; badges, and Football News.
          </p>
        </div>
        <Link href="/sports" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
          View Public Football Page ↗
        </Link>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'national' as AdminTab, label: '🇸🇱 Leone Stars Starting XI' },
          { id: 'clubs' as AdminTab, label: `🛡️ SLPL Clubs (${hub?.clubs.length ?? 0})` },
          { id: 'news' as AdminTab, label: `📰 Football News (${posts.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id)
              setError('')
              setStatusMsg('')
            }}
            style={
              activeTab === tab.id
                ? btnPrimary
                : { ...btnSecondary, borderColor: ADMIN_THEME.border }
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.35)',
            color: '#fca5a5',
            fontSize: '13px',
          }}
        >
          {error}
        </div>
      )}
      {statusMsg && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(34,197,94,0.12)',
            border: '1px solid rgba(34,197,94,0.35)',
            color: '#86efac',
            fontSize: '13px',
          }}
        >
          {statusMsg}
        </div>
      )}

      {/* TAB 1: LEONE STARS STARTING XI */}
      {activeTab === 'national' && (
        <div style={cardStyle}>
          {hubLoading || !hub ? (
            <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
              Loading Leone Stars squad...
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                saveHub(hub, 'Leone Stars Starting XI saved and published.')
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: 800, margin: 0 }}>
                  National Team Profile &amp; Starting XI
                </h2>
                <button type="submit" disabled={hubSaving} style={btnPrimary}>
                  {hubSaving ? 'Saving...' : 'Save Leone Stars XI'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Team Name</label>
                  <input
                    value={hub.nationalTeam.name}
                    onChange={(e) => updateNationalField('name', e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Nickname</label>
                  <input
                    value={hub.nationalTeam.nickname}
                    onChange={(e) => updateNationalField('nickname', e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Head Coach</label>
                  <input
                    value={hub.nationalTeam.coach}
                    onChange={(e) => updateNationalField('coach', e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Formation</label>
                  <input
                    value={hub.nationalTeam.formation}
                    onChange={(e) => updateNationalField('formation', e.target.value)}
                    placeholder="4-3-3"
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Home Stadium</label>
                  <input
                    value={hub.nationalTeam.homeStadium}
                    onChange={(e) => updateNationalField('homeStadium', e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>
              </div>

              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '10px', color: ADMIN_THEME.text }}>
                  Starting XI Lineup (11 Players)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {hub.nationalTeam.startingXI.map((player, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '70px 90px 1fr 1fr',
                        gap: '8px',
                        alignItems: 'center',
                        padding: '8px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${ADMIN_THEME.border}`,
                      }}
                    >
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={player.number}
                        onChange={(e) => updateNationalPlayer(idx, 'number', Number(e.target.value))}
                        style={inputStyle}
                        title="Shirt Number"
                      />
                      <select
                        value={player.position}
                        onChange={(e) =>
                          updateNationalPlayer(idx, 'position', e.target.value as LineupPlayer['position'])
                        }
                        style={inputStyle}
                      >
                        {POSITIONS.map((pos) => (
                          <option key={pos} value={pos} style={{ background: '#0f1623' }}>
                            {pos}
                          </option>
                        ))}
                      </select>
                      <input
                        value={player.name}
                        onChange={(e) => updateNationalPlayer(idx, 'name', e.target.value)}
                        placeholder="Player Name"
                        style={inputStyle}
                        required
                      />
                      <input
                        value={player.club || ''}
                        onChange={(e) => updateNationalPlayer(idx, 'club', e.target.value)}
                        placeholder="Club"
                        style={inputStyle}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: 20 SLPL CLUBS & BADGES */}
      {activeTab === 'clubs' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 280px) 1fr', gap: '16px', alignItems: 'start' }}>
          {/* Club Selector List */}
          <div style={{ ...cardStyle, padding: '12px', maxHeight: '760px', overflowY: 'auto' }}>
            <div style={{ fontSize: '12px', fontWeight: 800, color: ADMIN_THEME.textMuted, textTransform: 'uppercase', marginBottom: '10px', padding: '0 4px' }}>
              SLPL Clubs ({hub?.clubs.length ?? 0})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {hub?.clubs.map((club, index) => {
                const isSelected = club.id === selectedClubId
                return (
                  <div
                    key={club.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedClubId(club.id)}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        textAlign: 'left',
                        padding: '9px 10px',
                        borderRadius: '10px',
                        border: isSelected ? `1px solid ${ADMIN_THEME.primary}` : `1px solid ${ADMIN_THEME.border}`,
                        background: isSelected ? 'rgba(59,130,246,0.16)' : 'rgba(255,255,255,0.02)',
                        color: ADMIN_THEME.text,
                        cursor: 'pointer',
                      }}
                    >
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          background: club.badge_url ? '#0b101b' : `linear-gradient(135deg, ${club.colors[0]}, ${club.colors[1]})`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '10px',
                          fontWeight: 900,
                          flexShrink: 0,
                          overflow: 'hidden',
                          border: '1px solid rgba(255,255,255,0.15)',
                        }}
                      >
                        {club.badge_url ? (
                          <img src={club.badge_url} alt={club.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          club.shortName
                        )}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {index + 1}. {club.name}
                        </div>
                        <div style={{ fontSize: '11px', color: ADMIN_THEME.textMuted }}>{club.city}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={hubSaving}
                      onClick={() => handleDeleteClub(club)}
                      title={`Delete ${club.name}`}
                      style={{
                        ...btnDanger,
                        padding: '8px 9px',
                        fontSize: '12px',
                        flexShrink: 0,
                      }}
                    >
                      🗑
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Selected Club Editor */}
          <div style={cardStyle}>
            {!selectedClub || !hub ? (
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
                Select a club from the list to edit its badge, bio, and Starting XI.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  saveHub(hub, `${selectedClub.name} updated and published.`)
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <h2 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>
                    {selectedClub.name}
                  </h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={hubSaving}
                      onClick={() => handleDeleteClub(selectedClub)}
                      style={btnDanger}
                    >
                      Delete Club
                    </button>
                    <button type="submit" disabled={hubSaving} style={btnPrimary}>
                      {hubSaving ? 'Saving...' : 'Save Club Changes'}
                    </button>
                  </div>
                </div>

                {/* Club Badge Upload + URL */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap',
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${ADMIN_THEME.border}`,
                  }}
                >
                  <div
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '14px',
                      background: selectedClub.badge_url
                        ? '#0b101b'
                        : `linear-gradient(135deg, ${selectedClub.colors[0]}, ${selectedClub.colors[1]})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '15px',
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    {selectedClub.badge_url ? (
                      <img src={selectedClub.badge_url} alt={selectedClub.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      selectedClub.shortName
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: '220px' }}>
                    <label style={labelStyle}>Club Badge URL or Upload Image</label>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <input
                        value={selectedClub.badge_url || ''}
                        onChange={(e) =>
                          updateClub(selectedClub.id, (c) => ({ ...c, badge_url: e.target.value }))
                        }
                        placeholder="https://... or upload badge"
                        style={{ ...inputStyle, flex: 1, minWidth: '180px' }}
                      />
                      <label style={{ ...btnSecondary, cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                        {uploadingBadge ? 'Uploading...' : 'Upload Badge'}
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleBadgeUpload(selectedClub.id, file)
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Club Metadata */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Club Name</label>
                    <input
                      value={selectedClub.name}
                      onChange={(e) =>
                        updateClub(selectedClub.id, (c) => ({ ...c, name: e.target.value }))
                      }
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Short Code (3 chars)</label>
                    <input
                      value={selectedClub.shortName}
                      maxLength={4}
                      onChange={(e) =>
                        updateClub(selectedClub.id, (c) => ({ ...c, shortName: e.target.value.toUpperCase() }))
                      }
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>City / District</label>
                    <input
                      value={selectedClub.city}
                      onChange={(e) =>
                        updateClub(selectedClub.id, (c) => ({ ...c, city: e.target.value }))
                      }
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Home Stadium</label>
                    <input
                      value={selectedClub.stadium}
                      onChange={(e) =>
                        updateClub(selectedClub.id, (c) => ({ ...c, stadium: e.target.value }))
                      }
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Founded</label>
                    <input
                      value={selectedClub.founded}
                      onChange={(e) =>
                        updateClub(selectedClub.id, (c) => ({ ...c, founded: e.target.value }))
                      }
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Primary / Secondary Colors</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={selectedClub.colors[0]}
                        onChange={(e) =>
                          updateClub(selectedClub.id, (c) => ({
                            ...c,
                            colors: [e.target.value, c.colors[1]],
                          }))
                        }
                        style={{ ...inputStyle, padding: '2px', height: '38px' }}
                      />
                      <input
                        type="color"
                        value={selectedClub.colors[1]}
                        onChange={(e) =>
                          updateClub(selectedClub.id, (c) => ({
                            ...c,
                            colors: [c.colors[0], e.target.value],
                          }))
                        }
                        style={{ ...inputStyle, padding: '2px', height: '38px' }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Club Bio</label>
                  <textarea
                    rows={3}
                    value={selectedClub.bio}
                    onChange={(e) =>
                      updateClub(selectedClub.id, (c) => ({ ...c, bio: e.target.value }))
                    }
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                {/* Club Starting XI */}
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '8px' }}>
                    {selectedClub.name} Starting XI
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedClub.startingXI.map((player, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '70px 90px 1fr',
                          gap: '8px',
                          alignItems: 'center',
                        }}
                      >
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={player.number}
                          onChange={(e) =>
                            updateClubPlayer(selectedClub.id, idx, 'number', Number(e.target.value))
                          }
                          style={inputStyle}
                        />
                        <select
                          value={player.position}
                          onChange={(e) =>
                            updateClubPlayer(
                              selectedClub.id,
                              idx,
                              'position',
                              e.target.value as LineupPlayer['position']
                            )
                          }
                          style={inputStyle}
                        >
                          {POSITIONS.map((pos) => (
                            <option key={pos} value={pos} style={{ background: '#0f1623' }}>
                              {pos}
                            </option>
                          ))}
                        </select>
                        <input
                          value={player.name}
                          onChange={(e) =>
                            updateClubPlayer(selectedClub.id, idx, 'name', e.target.value)
                          }
                          placeholder="Player Name"
                          style={inputStyle}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FOOTBALL NEWS */}
      {activeTab === 'news' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <form onSubmit={handleNewsSubmit} style={cardStyle}>
            <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
              {editingId ? 'Edit Football News Post' : 'Publish Football News Post'}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Headline *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  placeholder="SLPL matchday recap or Leone Stars update..."
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Author</label>
                <input
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Cover Image URL</label>
                <input
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://..."
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginTop: '12px' }}>
              <label style={labelStyle}>Short Excerpt</label>
              <input
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                placeholder="Match summary or key highlight..."
                style={inputStyle}
              />
            </div>

            <div style={{ marginTop: '12px' }}>
              <label style={labelStyle}>Full Match Report / Story</label>
              <textarea
                rows={5}
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Write the full football story..."
                style={{ ...inputStyle, resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published
              </label>
              <button type="submit" disabled={newsSaving} style={btnPrimary}>
                {newsSaving ? 'Saving...' : editingId ? 'Update Football Post' : 'Publish Football Post'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm(emptySports)
                  }}
                  style={btnSecondary}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <div style={cardStyle}>
            <div style={{ fontSize: '15px', fontWeight: 800, marginBottom: '12px' }}>
              Football News Posts ({posts.length})
            </div>
            {newsLoading ? (
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px' }}>Loading...</p>
            ) : posts.length === 0 ? (
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px' }}>No football news posts yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {posts.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.02)',
                      border: `1px solid ${ADMIN_THEME.border}`,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{p.title}</div>
                      <div style={{ fontSize: '12px', color: ADMIN_THEME.textMuted }}>
                        {p.category || 'FOOTBALL'} · {p.author || 'Zero Sports'} · {p.published === false ? 'Draft' : 'Published'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" onClick={() => handleEditNews(p)} style={btnSecondary}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteNews(p.id)} style={btnDanger}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
