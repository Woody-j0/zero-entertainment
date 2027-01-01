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
import type { ContactMessage, ContactMessageStatus } from '../../lib/contactStore'

type ContactTab = 'inbox' | 'settings'

const STATUS_META: Record<
  ContactMessageStatus,
  { label: string; color: string; bg: string; border: string }
> = {
  new: {
    label: 'NEW',
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.16)',
    border: 'rgba(59,130,246,0.35)',
  },
  read: {
    label: 'READ',
    color: '#cbd5e1',
    bg: 'rgba(148,163,184,0.14)',
    border: 'rgba(148,163,184,0.3)',
  },
  replied: {
    label: 'REPLIED',
    color: '#4ade80',
    bg: 'rgba(34,197,94,0.14)',
    border: 'rgba(34,197,94,0.35)',
  },
  archived: {
    label: 'ARCHIVED',
    color: '#94a3b8',
    bg: 'rgba(100,116,139,0.14)',
    border: 'rgba(100,116,139,0.3)',
  },
}

export default function AdminContactPage() {
  const [activeTab, setActiveTab] = useState<ContactTab>('inbox')

  // Inbox state
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'all' | ContactMessageStatus>('all')
  const [search, setSearch] = useState('')
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)

  // Contact / Find Us settings state
  const [findUs, setFindUs] = useState({
    location: 'Freetown, Sierra Leone',
    contactEmail: 'info@zeroentertainment.sl',
    contactPhone: '+232 78 659 487',
    facebookUrl: '',
    instagramUrl: '',
    tiktokUrl: '',
    youtubeUrl: '',
  })
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)

  const [error, setError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  const loadMessages = async () => {
    setLoading(true)
    try {
      const res = await adminFetch<{ data: ContactMessage[] }>('/api/contact')
      const list = Array.isArray(res.data) ? res.data : []
      setMessages(list)
      const drafts: Record<string, string> = {}
      list.forEach((m) => {
        drafts[m.id] = m.adminNote || ''
      })
      setNoteDrafts(drafts)
    } catch (err: any) {
      setError(err.message || 'Failed to load contact messages.')
    } finally {
      setLoading(false)
    }
  }

  const loadSettings = async () => {
    setSettingsLoading(true)
    try {
      const res = await fetch('/api/site-settings')
      if (res.ok) {
        const json = await res.json()
        if (json?.data) {
          setFindUs({
            location: json.data.location || 'Freetown, Sierra Leone',
            contactEmail: json.data.contactEmail || 'info@zeroentertainment.sl',
            contactPhone: json.data.contactPhone || '+232 78 659 487',
            facebookUrl: json.data.facebookUrl || '',
            instagramUrl: json.data.instagramUrl || '',
            tiktokUrl: json.data.tiktokUrl || '',
            youtubeUrl: json.data.youtubeUrl || '',
          })
        }
      }
    } catch {
      // Ignore
    } finally {
      setSettingsLoading(false)
    }
  }

  useEffect(() => {
    loadMessages()
    loadSettings()
  }, [])

  const updateMessage = async (
    id: string,
    patch: { status?: ContactMessageStatus; adminNote?: string },
    feedback?: string
  ) => {
    setBusyId(id)
    setError('')
    setStatusMsg('')
    try {
      const res = await adminFetch<{ data: ContactMessage }>(`/api/contact/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      })
      if (res.data) {
        setMessages((prev) => prev.map((m) => (m.id === id ? res.data : m)))
      }
      if (feedback) setStatusMsg(feedback)
    } catch (err: any) {
      setError(err.message || 'Failed to update message.')
    } finally {
      setBusyId(null)
    }
  }

  const deleteMessage = async (id: string) => {
    if (!confirm('Delete this contact message permanently?')) return
    setBusyId(id)
    setError('')
    setStatusMsg('')
    try {
      await adminFetch(`/api/contact/${id}`, { method: 'DELETE' })
      setMessages((prev) => prev.filter((m) => m.id !== id))
      setStatusMsg('Message deleted.')
    } catch (err: any) {
      setError(err.message || 'Failed to delete message.')
    } finally {
      setBusyId(null)
    }
  }

  const saveContactSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingSettings(true)
    setError('')
    setStatusMsg('')
    try {
      await adminFetch('/api/site-settings', {
        method: 'PUT',
        body: JSON.stringify(findUs),
      })
      setStatusMsg('Contact Us details & Find Us section updated!')
    } catch (err: any) {
      setError(err.message || 'Failed to save Contact Us settings.')
    } finally {
      setSavingSettings(false)
    }
  }

  const newCount = messages.filter((m) => m.status === 'new').length
  const filteredMessages = messages.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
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
            Contact Us &amp; Messages Inbox
          </h1>
          <p style={{ margin: 0, color: ADMIN_THEME.textMuted, fontSize: '13px' }}>
            Read and respond to user messages from the Contact Us page, and manage your Find Us details.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={loadMessages} style={btnSecondary}>
            ↻ Refresh Inbox
          </button>
          <Link href="/contact" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View Contact Page ↗
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            setActiveTab('inbox')
            setError('')
            setStatusMsg('')
          }}
          style={
            activeTab === 'inbox'
              ? btnPrimary
              : { ...btnSecondary, borderColor: ADMIN_THEME.border }
          }
        >
          📥 Messages Inbox ({messages.length}){newCount > 0 ? ` · ${newCount} New` : ''}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('settings')
            setError('')
            setStatusMsg('')
          }}
          style={
            activeTab === 'settings'
              ? btnPrimary
              : { ...btnSecondary, borderColor: ADMIN_THEME.border }
          }
        >
          📍 Find Us &amp; Contact Info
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

      {/* TAB 1: MESSAGES INBOX */}
      {activeTab === 'inbox' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
              {(['all', 'new', 'read', 'replied', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  style={
                    statusFilter === st
                      ? { ...btnPrimary, padding: '7px 12px', fontSize: '12px' }
                      : { ...btnSecondary, padding: '7px 12px', fontSize: '12px' }
                  }
                >
                  {st.toUpperCase()}
                </button>
              ))}
            </div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject, or message..."
              style={{ ...inputStyle, maxWidth: '300px' }}
            />
          </div>

          {loading ? (
            <div style={cardStyle}>
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
                Loading messages...
              </p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div style={cardStyle}>
              <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
                No contact messages found{statusFilter !== 'all' ? ` with status "${statusFilter}"` : ''}.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredMessages.map((m) => {
                const meta = STATUS_META[m.status] || STATUS_META.new
                const cleanWa = m.phone ? m.phone.replace(/[^\d]/g, '') : ''
                return (
                  <div
                    key={m.id}
                    style={{
                      ...cardStyle,
                      borderColor:
                        m.status === 'new' ? 'rgba(59,130,246,0.45)' : ADMIN_THEME.border,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '10px',
                        marginBottom: '10px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 800,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              color: meta.color,
                              background: meta.bg,
                              border: `1px solid ${meta.border}`,
                            }}
                          >
                            {meta.label}
                          </span>
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '6px',
                              background: 'rgba(255,255,255,0.06)',
                              color: ADMIN_THEME.text,
                            }}
                          >
                            {m.subject || 'General Inquiry'}
                          </span>
                          <strong style={{ fontSize: '15px' }}>{m.name}</strong>
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: ADMIN_THEME.textMuted,
                            marginTop: '6px',
                            display: 'flex',
                            gap: '12px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <a
                            href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                            style={{ color: '#60a5fa', textDecoration: 'none' }}
                          >
                            📧 {m.email}
                          </a>
                          {m.phone && (
                            <a
                              href={cleanWa ? `https://wa.me/${cleanWa}` : undefined}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: '#4ade80', textDecoration: 'none' }}
                            >
                              📱 {m.phone}
                            </a>
                          )}
                          <span>🕒 {new Date(m.createdAt).toLocaleString()}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <a
                          href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                          onClick={() => {
                            if (m.status === 'new' || m.status === 'read') {
                              updateMessage(m.id, { status: 'replied' })
                            }
                          }}
                          style={{ ...btnPrimary, textDecoration: 'none', padding: '7px 12px', fontSize: '12px' }}
                        >
                          Reply via Email ↗
                        </a>
                        {m.status !== 'read' && (
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() => updateMessage(m.id, { status: 'read' }, 'Marked as read.')}
                            style={{ ...btnSecondary, padding: '7px 10px', fontSize: '12px' }}
                          >
                            Mark Read
                          </button>
                        )}
                        {m.status !== 'replied' && (
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() =>
                              updateMessage(m.id, { status: 'replied' }, 'Marked as replied.')
                            }
                            style={{ ...btnSecondary, padding: '7px 10px', fontSize: '12px' }}
                          >
                            Mark Replied
                          </button>
                        )}
                        {m.status !== 'archived' && (
                          <button
                            type="button"
                            disabled={busyId === m.id}
                            onClick={() =>
                              updateMessage(m.id, { status: 'archived' }, 'Message archived.')
                            }
                            style={{ ...btnSecondary, padding: '7px 10px', fontSize: '12px' }}
                          >
                            Archive
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === m.id}
                          onClick={() => deleteMessage(m.id)}
                          style={{ ...btnDanger, padding: '7px 10px', fontSize: '12px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${ADMIN_THEME.border}`,
                        fontSize: '14px',
                        lineHeight: 1.6,
                        whiteSpace: 'pre-wrap',
                        marginBottom: '12px',
                      }}
                    >
                      {m.message}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <input
                        value={noteDrafts[m.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                        }
                        placeholder="Internal admin note (optional)..."
                        style={{ ...inputStyle, flex: 1, minWidth: '220px' }}
                      />
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() =>
                          updateMessage(
                            m.id,
                            { adminNote: noteDrafts[m.id] ?? '' },
                            'Admin note saved.'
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
        </div>
      )}

      {/* TAB 2: FIND US & CONTACT INFO */}
      {activeTab === 'settings' && (
        <div style={cardStyle}>
          {settingsLoading ? (
            <p style={{ color: ADMIN_THEME.textMuted, fontSize: '13px', margin: 0 }}>
              Loading Contact Us settings...
            </p>
          ) : (
            <form
              onSubmit={saveContactSettings}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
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
                  Find Us &amp; Social Links (Contact Us Page)
                </h2>
                <button type="submit" disabled={savingSettings} style={btnPrimary}>
                  {savingSettings ? 'Saving...' : 'Save Contact Details'}
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '12px',
                }}
              >
                <div>
                  <label style={labelStyle}>Location</label>
                  <input
                    value={findUs.location}
                    onChange={(e) => setFindUs({ ...findUs, location: e.target.value })}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Contact Email (Used for Email Us &amp; Ads)</label>
                  <input
                    type="email"
                    value={findUs.contactEmail}
                    onChange={(e) => setFindUs({ ...findUs, contactEmail: e.target.value })}
                    style={inputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>WhatsApp / Phone Number</label>
                  <input
                    value={findUs.contactPhone}
                    onChange={(e) => setFindUs({ ...findUs, contactPhone: e.target.value })}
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
                  <label style={labelStyle}>Facebook URL</label>
                  <input
                    value={findUs.facebookUrl}
                    onChange={(e) => setFindUs({ ...findUs, facebookUrl: e.target.value })}
                    placeholder="https://facebook.com/..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Instagram URL</label>
                  <input
                    value={findUs.instagramUrl}
                    onChange={(e) => setFindUs({ ...findUs, instagramUrl: e.target.value })}
                    placeholder="https://instagram.com/..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>TikTok URL</label>
                  <input
                    value={findUs.tiktokUrl}
                    onChange={(e) => setFindUs({ ...findUs, tiktokUrl: e.target.value })}
                    placeholder="https://tiktok.com/..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>YouTube URL</label>
                  <input
                    value={findUs.youtubeUrl}
                    onChange={(e) => setFindUs({ ...findUs, youtubeUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    style={inputStyle}
                  />
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
