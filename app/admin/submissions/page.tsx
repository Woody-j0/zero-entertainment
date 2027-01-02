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
import {
  DEFAULT_SUBMISSION_SETTINGS,
  SUBMISSION_STREAMING_PLATFORMS,
  type MusicSubmission,
  type PaymentStatus,
  type SubmissionSettings,
  type SubmissionStatus,
  type SubmissionStreamingLinks,
} from '../../lib/submissionTypes'

type AdminSubTab = 'queue' | 'pricing'

const STATUS_STYLES: Record<
  SubmissionStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  pending: {
    label: 'PENDING',
    color: '#fbbf24',
    bg: 'rgba(245,158,11,0.14)',
    border: 'rgba(245,158,11,0.35)',
  },
  reviewing: {
    label: 'REVIEWING',
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.16)',
    border: 'rgba(59,130,246,0.35)',
  },
  approved: {
    label: 'APPROVED',
    color: '#34d399',
    bg: 'rgba(16,185,129,0.14)',
    border: 'rgba(16,185,129,0.35)',
  },
  published: {
    label: 'PUBLISHED',
    color: '#4ade80',
    bg: 'rgba(34,197,94,0.16)',
    border: 'rgba(34,197,94,0.4)',
  },
  declined: {
    label: 'DECLINED',
    color: '#f87171',
    bg: 'rgba(239,68,68,0.14)',
    border: 'rgba(239,68,68,0.35)',
  },
}

const PAYMENT_STYLES: Record<
  PaymentStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  unverified: {
    label: 'PAYMENT UNVERIFIED',
    color: '#fbbf24',
    bg: 'rgba(245,158,11,0.14)',
    border: 'rgba(245,158,11,0.35)',
  },
  verified: {
    label: 'PAYMENT VERIFIED',
    color: '#4ade80',
    bg: 'rgba(34,197,94,0.16)',
    border: 'rgba(34,197,94,0.4)',
  },
  rejected: {
    label: 'PAYMENT REJECTED',
    color: '#f87171',
    bg: 'rgba(239,68,68,0.14)',
    border: 'rgba(239,68,68,0.35)',
  },
}

function buildMergedStreamingLinks(sub: MusicSubmission): SubmissionStreamingLinks {
  const links: SubmissionStreamingLinks = { ...(sub.streaming_links || {}) }
  const lower = (sub.streamingUrl || '').toLowerCase()
  if (sub.streamingUrl) {
    if (lower.includes('audiomack') && !links.audiomack) links.audiomack = sub.streamingUrl
    else if (lower.includes('spotify') && !links.spotify) links.spotify = sub.streamingUrl
    else if ((lower.includes('music.apple') || lower.includes('itunes')) && !links.apple_music)
      links.apple_music = sub.streamingUrl
    else if (lower.includes('boomplay') && !links.boomplay) links.boomplay = sub.streamingUrl
    else if (lower.includes('soundcloud') && !links.soundcloud) links.soundcloud = sub.streamingUrl
    else if ((lower.includes('youtube') || lower.includes('youtu.be')) && !links.youtube_music)
      links.youtube_music = sub.streamingUrl
    else if (Object.values(links).filter(Boolean).length === 0) links.audiomack = sub.streamingUrl
  }
  if (sub.youtubeUrl && !links.youtube_music) {
    links.youtube_music = sub.youtubeUrl
  }
  return links
}

export default function AdminSubmissionsPage() {
  const [activeTab, setActiveTab] = useState<AdminSubTab>('queue')

  // Queue state
  const [items, setItems] = useState<MusicSubmission[]>([])
  const [storageMode, setStorageMode] = useState<'supabase' | 'local' | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('all')
  const [search, setSearch] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [linkDrafts, setLinkDrafts] = useState<Record<string, SubmissionStreamingLinks>>({})
  const [editingLinksId, setEditingLinksId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  // Pricing & Payment settings state
  const [settings, setSettings] = useState<SubmissionSettings>(DEFAULT_SUBMISSION_SETTINGS)
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)

  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminFetch<{ data: MusicSubmission[]; storage?: 'supabase' | 'local' }>(
        '/api/submissions'
      )
      const list = Array.isArray(res.data) ? res.data : []
      setItems(list)
      setStorageMode(res.storage || null)
      const nextNotes: Record<string, string> = {}
      const nextLinks: Record<string, SubmissionStreamingLinks> = {}
      list.forEach((s) => {
        nextNotes[s.id] = s.adminNote || ''
        nextLinks[s.id] = buildMergedStreamingLinks(s)
      })
      setNotes(nextNotes)
      setLinkDrafts(nextLinks)
    } catch (err: any) {
      setError(err.message || 'Failed to load music submissions.')
    } finally {
      setLoading(false)
    }
  }

  const loadSettings = async () => {
    setSettingsLoading(true)
    try {
      const res = await fetch('/api/submissions/settings')
      if (res.ok) {
        const json = await res.json()
        if (json?.data) setSettings(json.data)
      }
    } catch {
      // Ignore
    } finally {
      setSettingsLoading(false)
    }
  }

  useEffect(() => {
    load()
    loadSettings()
  }, [])

  const updateItem = async (
    id: string,
    patch: {
      status?: SubmissionStatus
      paymentStatus?: PaymentStatus
      adminNote?: string
      streaming_links?: SubmissionStreamingLinks
    },
    msg?: string
  ) => {
    setBusyId(id)
    setError('')
    setStatusMsg('')
    try {
      const res = await adminFetch<{ data: MusicSubmission }>(`/api/submissions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      if (res.data) {
        setItems((prev) => prev.map((s) => (s.id === id ? res.data : s)))
      }
      if (msg) setStatusMsg(msg)
    } catch (err: any) {
      setError(err.message || 'Failed to update submission.')
    } finally {
      setBusyId(null)
    }
  }

  const publishToMusicPage = async (sub: MusicSubmission) => {
    if (
      sub.feeAmount > 0 &&
      sub.paymentStatus !== 'verified' &&
      !confirm(
        `Payment (${sub.currency} ${sub.feeAmount}) is not marked verified yet. Publish to the Music page anyway?`
      )
    ) {
      return
    }

    setBusyId(sub.id)
    setError('')
    setStatusMsg('')
    try {
      const artist = sub.featuring
        ? `${sub.artistName} ft. ${sub.featuring}`
        : sub.artistName
      const mergedLinks = linkDrafts[sub.id] || buildMergedStreamingLinks(sub)
      await adminFetch('/api/songs', {
        method: 'POST',
        body: JSON.stringify({
          title: sub.trackTitle,
          artist,
          genre: sub.genre || 'AFROBEATS',
          duration: '3:00',
          plays: 0,
          new_release: true,
          hot: false,
          published: true,
          cover_url: sub.coverUrl || null,
          streaming_links: mergedLinks,
        }),
      })
      await updateItem(
        sub.id,
        { status: 'published', paymentStatus: 'verified', streaming_links: mergedLinks },
        `"${sub.trackTitle}" by ${sub.artistName} verified & published to the Music page!`
      )
    } catch (err: any) {
      setError(err.message || 'Failed to publish song to Music page.')
      setBusyId(null)
    }
  }

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this music submission permanently?')) return
    setBusyId(id)
    setError('')
    setStatusMsg('')
    try {
      await adminFetch(`/api/submissions/${id}`, { method: 'DELETE' })
      setItems((prev) => prev.filter((s) => s.id !== id))
      setStatusMsg('Submission deleted.')
    } catch (err: any) {
      setError(err.message || 'Failed to delete submission.')
    } finally {
      setBusyId(null)
    }
  }

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    setError('')
    setStatusMsg('')
    try {
      const res = await adminFetch<{ data: SubmissionSettings }>('/api/submissions/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      })
      if (res.data) setSettings(res.data)
      setStatusMsg('Submission pricing & payment details saved!')
    } catch (err: any) {
      setError(err.message || 'Failed to save pricing settings.')
    } finally {
      setSavingSettings(false)
    }
  }

  const updateTier = (index: number, field: 'title' | 'badge' | 'price' | 'desc', value: string | number) => {
    setSettings((prev) => ({
      ...prev,
      tiers: prev.tiers.map((t, i) => (i === index ? { ...t, [field]: value } : t)),
    }))
  }

  const pendingCount = items.filter((s) => s.status === 'pending').length
  const filtered = items.filter((s) => {
    if (filter !== 'all' && s.status !== filter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      s.artistName.toLowerCase().includes(q) ||
      s.trackTitle.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.paymentReference || '').toLowerCase().includes(q)
    )
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, margin: '0 0 4px' }}>
            A&amp;R Music Submissions &amp; Fees
          </h1>
          <p style={{ margin: 0, color: ADMIN_THEME.textMuted, fontSize: '13px' }}>
            Verify artist payments, review submissions from /submit, and configure required submission fees.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={load} style={btnSecondary}>
            ↻ Refresh
          </button>
          <Link href="/submit" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View Submit Portal ↗
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setActiveTab('queue')
            setError('')
            setStatusMsg('')
          }}
          style={
            activeTab === 'queue'
              ? btnPrimary
              : { ...btnSecondary, borderColor: ADMIN_THEME.border }
          }
        >
          🎧 Submissions Queue ({items.length}){pendingCount > 0 ? ` · ${pendingCount} Pending` : ''}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('pricing')
            setError('')
            setStatusMsg('')
          }}
          style={
            activeTab === 'pricing'
              ? btnPrimary
              : { ...btnSecondary, borderColor: ADMIN_THEME.border }
          }
        >
          💰 Pricing &amp; Payment Settings
        </button>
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

      {storageMode === 'local' && (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: '10px',
            background: 'rgba(245,158,11,0.12)',
            border: '1px solid rgba(245,158,11,0.35)',
            color: '#fcd34d',
            fontSize: '12.5px',
            lineHeight: 1.5,
          }}
        >
          <strong>Database Setup Recommended:</strong> Submissions are currently falling back to
          local file storage, which does not persist across Vercel serverless instances. Run{' '}
          <code>supabase/music_submissions.sql</code> once in your Supabase SQL Editor so every
          artist submission reliably appears here on Vercel.
        </div>
      )}

      {/* TAB 1: SUBMISSIONS QUEUE */}
      {activeTab === 'queue' && (
        <>
          <div
            style={{
              ...cardStyle,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {(['all', 'pending', 'reviewing', 'approved', 'published', 'declined'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilter(st)}
                    style={
                      filter === st
                        ? { ...btnPrimary, padding: '7px 12px', fontSize: '12px' }
                        : { ...btnSecondary, padding: '7px 12px', fontSize: '12px' }
                    }
                  >
                    {st.toUpperCase()}
                    {st === 'pending' && pendingCount > 0 ? ` (${pendingCount})` : ''}
                  </button>
                )
              )}
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search artist, track, or transaction ID..."
              style={{ ...inputStyle, maxWidth: '300px' }}
            />
          </div>

          {loading ? (
            <div style={cardStyle}>
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
                Loading submissions...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={cardStyle}>
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
                No music submissions found{filter !== 'all' ? ` with status "${filter}"` : ''}.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {filtered.map((s) => {
                const st = STATUS_STYLES[s.status] || STATUS_STYLES.pending
                const pm = PAYMENT_STYLES[s.paymentStatus || 'unverified'] || PAYMENT_STYLES.unverified
                const wa = s.whatsapp ? s.whatsapp.replace(/[^\d]/g, '') : ''
                return (
                  <div key={s.id} style={cardStyle}>
                    <div
                      style={{
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                      }}
                    >
                      {/* Cover Thumbnail */}
                      <div
                        style={{
                          width: '76px',
                          height: '76px',
                          borderRadius: '12px',
                          background: 'rgba(59,130,246,0.15)',
                          border: `1px solid ${ADMIN_THEME.border}`,
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '28px',
                          flexShrink: 0,
                        }}
                      >
                        {s.coverUrl ? (
                          <img
                            src={s.coverUrl}
                            alt={s.trackTitle}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          '🎵'
                        )}
                      </div>

                      {/* Details */}
                      <div style={{ flex: 1, minWidth: '240px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexWrap: 'wrap',
                            marginBottom: '6px',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              color: st.color,
                              background: st.bg,
                              border: `1px solid ${st.border}`,
                            }}
                          >
                            {st.label}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              color: pm.color,
                              background: pm.bg,
                              border: `1px solid ${pm.border}`,
                            }}
                          >
                            {pm.label}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: 'rgba(255,255,255,0.06)',
                            }}
                          >
                            {s.releaseType} · {s.genre}
                          </span>
                          <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 800 }}>
                            {s.promotionPackage} ({s.feeAmount > 0 ? `${s.currency} ${s.feeAmount}` : 'Free'})
                          </span>
                        </div>

                        <div style={{ fontSize: '17px', fontWeight: 900 }}>
                          {s.trackTitle}{' '}
                          <span
                            style={{
                              fontWeight: 600,
                              color: ADMIN_THEME.textMuted,
                              fontSize: '14px',
                            }}
                          >
                            — {s.artistName}
                            {s.featuring ? ` ft. ${s.featuring}` : ''}
                          </span>
                        </div>

                        {/* Payment Proof Box */}
                        {s.feeAmount > 0 && (
                          <div
                            style={{
                              marginTop: '8px',
                              padding: '8px 12px',
                              borderRadius: '8px',
                              background: 'rgba(16, 185, 129, 0.08)',
                              border: '1px solid rgba(16, 185, 129, 0.25)',
                              fontSize: '12px',
                              display: 'flex',
                              gap: '14px',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                            }}
                          >
                            <span>
                              💳 <strong>{s.paymentMethod || 'N/A'}</strong>
                            </span>
                            <span>
                              Ref/TXN: <strong>{s.paymentReference || 'Missing'}</strong>
                            </span>
                            {s.payerInfo && (
                              <span>
                                Sender: <strong>{s.payerInfo}</strong>
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          style={{
                            display: 'flex',
                            gap: '10px',
                            flexWrap: 'wrap',
                            fontSize: '12px',
                            color: ADMIN_THEME.textMuted,
                            marginTop: '8px',
                            alignItems: 'center',
                          }}
                        >
                          {SUBMISSION_STREAMING_PLATFORMS.filter((p) =>
                            Boolean((linkDrafts[s.id] || buildMergedStreamingLinks(s))[p.key])
                          ).map((p) => (
                            <a
                              key={p.key}
                              href={(linkDrafts[s.id] || buildMergedStreamingLinks(s))[p.key]}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                color: '#93c5fd',
                                fontWeight: 700,
                                textDecoration: 'none',
                                padding: '3px 8px',
                                borderRadius: '6px',
                                background: 'rgba(59,130,246,0.12)',
                                border: '1px solid rgba(59,130,246,0.28)',
                              }}
                            >
                              {p.icon} {p.label.replace(' URL', '')} ↗
                            </a>
                          ))}
                          <button
                            type="button"
                            onClick={() =>
                              setEditingLinksId(editingLinksId === s.id ? null : s.id)
                            }
                            style={{
                              ...btnSecondary,
                              padding: '4px 10px',
                              fontSize: '11px',
                            }}
                          >
                            {editingLinksId === s.id
                              ? 'Hide Streaming Links'
                              : '✏️ Edit Streaming Links'}
                          </button>
                          <a
                            href={`mailto:${s.email}?subject=${encodeURIComponent(
                              `Zero Entertainment A&R: ${s.trackTitle}`
                            )}`}
                            style={{ color: '#cbd5e1', textDecoration: 'none' }}
                          >
                            📧 {s.email}
                          </a>
                          {wa && (
                            <a
                              href={`https://wa.me/${wa}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#4ade80', textDecoration: 'none' }}
                            >
                              📱 {s.whatsapp}
                            </a>
                          )}
                          {s.city && <span>📍 {s.city}</span>}
                          <span>🕒 {new Date(s.createdAt).toLocaleString()}</span>
                        </div>

                        {editingLinksId === s.id && (
                          <div
                            style={{
                              marginTop: '10px',
                              padding: '12px',
                              borderRadius: '10px',
                              background: 'rgba(15, 23, 42, 0.85)',
                              border: `1px solid ${ADMIN_THEME.border}`,
                              display: 'grid',
                              gap: '10px',
                            }}
                          >
                            <div style={{ fontSize: '12px', fontWeight: 800, color: '#93c5fd' }}>
                              Streaming Platform Links (Passed to /music when published)
                            </div>
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: '8px',
                              }}
                            >
                              {SUBMISSION_STREAMING_PLATFORMS.map((p) => (
                                <div key={p.key}>
                                  <label style={{ ...labelStyle, fontSize: '10px' }}>
                                    {p.icon} {p.label}
                                  </label>
                                  <input
                                    type="url"
                                    value={linkDrafts[s.id]?.[p.key] || ''}
                                    onChange={(e) =>
                                      setLinkDrafts((prev) => ({
                                        ...prev,
                                        [s.id]: {
                                          ...(prev[s.id] || buildMergedStreamingLinks(s)),
                                          [p.key]: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder={p.placeholder}
                                    style={{ ...inputStyle, padding: '7px 10px', fontSize: '12px' }}
                                  />
                                </div>
                              ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                              <button
                                type="button"
                                disabled={busyId === s.id}
                                onClick={() =>
                                  updateItem(
                                    s.id,
                                    { streaming_links: linkDrafts[s.id] || {} },
                                    'Streaming links saved for this submission.'
                                  )
                                }
                                style={{ ...btnPrimary, padding: '7px 12px', fontSize: '12px' }}
                              >
                                Save Streaming Links
                              </button>
                            </div>
                          </div>
                        )}

                        {s.bioOrStory && (
                          <div
                            style={{
                              marginTop: '10px',
                              padding: '10px 12px',
                              borderRadius: '8px',
                              background: 'rgba(255,255,255,0.03)',
                              border: `1px solid ${ADMIN_THEME.border}`,
                              fontSize: '13px',
                              lineHeight: 1.5,
                            }}
                          >
                            {s.bioOrStory}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {s.paymentStatus !== 'verified' && (
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() =>
                              updateItem(
                                s.id,
                                { paymentStatus: 'verified', status: 'approved' },
                                'Payment verified & track marked eligible.'
                              )
                            }
                            style={{
                              ...btnSecondary,
                              borderColor: 'rgba(34,197,94,0.45)',
                              color: '#4ade80',
                              padding: '8px 10px',
                              fontSize: '12px',
                            }}
                          >
                            ✓ Verify Payment
                          </button>
                        )}
                        {s.status !== 'published' && (
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() => publishToMusicPage(s)}
                            style={{ ...btnPrimary, padding: '8px 12px', fontSize: '12px' }}
                          >
                            🚀 Publish to Music
                          </button>
                        )}
                        {s.paymentStatus !== 'rejected' && s.status !== 'published' && (
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() =>
                              updateItem(
                                s.id,
                                { paymentStatus: 'rejected', status: 'declined' },
                                'Payment rejected & submission declined.'
                              )
                            }
                            style={{ ...btnSecondary, padding: '8px 10px', fontSize: '12px' }}
                          >
                            ✗ Reject Payment
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => deleteItem(s.id)}
                          style={{ ...btnDanger, padding: '8px 10px', fontSize: '12px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Admin Note */}
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: `1px solid ${ADMIN_THEME.border}`,
                        flexWrap: 'wrap',
                      }}
                    >
                      <input
                        value={notes[s.id] ?? ''}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [s.id]: e.target.value }))
                        }
                        placeholder="Internal A&R / payment verification note..."
                        style={{ ...inputStyle, flex: 1, minWidth: '220px' }}
                      />
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() =>
                          updateItem(
                            s.id,
                            { adminNote: notes[s.id] ?? '' },
                            'A&R note saved.'
                          )
                        }
                        style={{ ...btnSecondary, padding: '9px 14px', fontSize: '12px' }}
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 2: PRICING & PAYMENT SETTINGS */}
      {activeTab === 'pricing' && (
        <div style={cardStyle}>
          {settingsLoading ? (
            <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
              Loading pricing settings...
            </p>
          ) : (
            <form
              onSubmit={saveSettings}
              style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <h2 style={{ fontSize: '17px', fontWeight: 800, margin: 0 }}>
                  Monetized Music Submission Fees &amp; Accounts
                </h2>
                <button type="submit" disabled={savingSettings} style={btnPrimary}>
                  {savingSettings ? 'Saving...' : 'Save Pricing & Payment Settings'}
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={settings.requirePayment}
                    onChange={(e) =>
                      setSettings({ ...settings, requirePayment: e.target.checked })
                    }
                  />
                  Require Payment Before Music Submission
                </label>
                <div>
                  <label style={labelStyle}>Currency Label</label>
                  <input
                    value={settings.currency}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    placeholder="Le"
                    style={inputStyle}
                    required
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <div>
                  <label style={labelStyle}>Orange Money Number</label>
                  <input
                    value={settings.orangeMoneyNumber}
                    onChange={(e) =>
                      setSettings({ ...settings, orangeMoneyNumber: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Orange Money Account Name</label>
                  <input
                    value={settings.orangeMoneyName}
                    onChange={(e) =>
                      setSettings({ ...settings, orangeMoneyName: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Afrimoney Number</label>
                  <input
                    value={settings.afrimoneyNumber}
                    onChange={(e) =>
                      setSettings({ ...settings, afrimoneyNumber: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Afrimoney Account Name</label>
                  <input
                    value={settings.afrimoneyName}
                    onChange={(e) =>
                      setSettings({ ...settings, afrimoneyName: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Qmoney Number</label>
                  <input
                    value={settings.qmoneyNumber || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, qmoneyNumber: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Qmoney Account Name</label>
                  <input
                    value={settings.qmoneyName || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, qmoneyName: e.target.value })
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Bank / Other Payment Details (Optional)</label>
                <input
                  value={settings.bankDetails}
                  onChange={(e) => setSettings({ ...settings, bankDetails: e.target.value })}
                  placeholder="e.g. Rokel Commercial Bank — Account #..."
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Payment Instructions Shown on /submit</label>
                <textarea
                  rows={2}
                  value={settings.paymentInstructions}
                  onChange={(e) =>
                    setSettings({ ...settings, paymentInstructions: e.target.value })
                  }
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '10px' }}>
                  Submission Tiers &amp; Required Fees ({settings.currency})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {settings.tiers.map((tier, idx) => (
                    <div
                      key={tier.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 120px 130px 1.6fr',
                        gap: '8px',
                        padding: '10px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${ADMIN_THEME.border}`,
                      }}
                    >
                      <input
                        value={tier.title}
                        onChange={(e) => updateTier(idx, 'title', e.target.value)}
                        placeholder="Package Title"
                        style={inputStyle}
                      />
                      <input
                        type="number"
                        min={0}
                        value={tier.price}
                        onChange={(e) => updateTier(idx, 'price', Number(e.target.value))}
                        placeholder="Fee"
                        style={inputStyle}
                      />
                      <input
                        value={tier.badge}
                        onChange={(e) => updateTier(idx, 'badge', e.target.value)}
                        placeholder="Badge"
                        style={inputStyle}
                      />
                      <input
                        value={tier.desc}
                        onChange={(e) => updateTier(idx, 'desc', e.target.value)}
                        placeholder="Description"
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
    </div>
  )
}
