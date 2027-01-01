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
import { DEFAULT_ABOUT_CONTENT, type AboutContent } from '../../lib/aboutTypes'

export default function AdminAboutPage() {
  const [content, setContent] = useState<AboutContent>(DEFAULT_ABOUT_CONTENT)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  const handleImageUpload = async (idx: number, file?: File) => {
    if (!file) return
    setUploadingIdx(idx)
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
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Upload failed')
      }
      setContent(prev => ({
        ...prev,
        team: prev.team.map((m, i) => (i === idx ? { ...m, image_url: json.url } : m)),
      }))
    } catch (err: any) {
      setError(err.message || 'Failed to upload image.')
    } finally {
      setUploadingIdx(null)
    }
  }

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminFetch<{ data: AboutContent }>('/api/about')
        if (res.data) setContent(res.data)
      } catch (err: any) {
        setError(err.message || 'Failed to load About page content.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setStatusMsg('')
    setError('')
    try {
      const res = await adminFetch<{ data: AboutContent }>('/api/about', {
        method: 'PUT',
        body: JSON.stringify(content),
      })
      setContent(res.data)
      setStatusMsg('About page updated live!')
    } catch (err: any) {
      setError(err.message || 'Failed to save About page.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div style={{ color: ADMIN_THEME.textMuted }}>Loading About page editor...</div>
  }

  return (
    <form onSubmit={handleSave} style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>About Page Editor</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Edit your story, stats, mission, core values, and team members shown on /about.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/about" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View /about ↗
          </Link>
          <button type="submit" disabled={saving} style={btnPrimary}>
            {saving ? 'Saving...' : 'Save About Page'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.35)',
            color: '#6ee7b7',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}
      {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}

      {/* Hero & Stats */}
      <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Hero &amp; Stats</h2>
        <div>
          <label style={labelStyle}>Hero Subtitle</label>
          <textarea
            rows={2}
            value={content.heroSubtitle}
            onChange={e => setContent({ ...content, heroSubtitle: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {content.stats.map((st, idx) => (
            <div key={idx} style={{ display: 'grid', gap: 6, padding: 10, borderRadius: 10, background: '#061020' }}>
              <input
                value={st.num}
                onChange={e =>
                  setContent({
                    ...content,
                    stats: content.stats.map((s, i) => (i === idx ? { ...s, num: e.target.value } : s)),
                  })
                }
                placeholder="Value (e.g. 500+)"
                style={inputStyle}
              />
              <input
                value={st.label}
                onChange={e =>
                  setContent({
                    ...content,
                    stats: content.stats.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                  })
                }
                placeholder="Label (e.g. Artists)"
                style={inputStyle}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Mission &amp; Story</h2>
        <div>
          <label style={labelStyle}>Mission Headline</label>
          <input
            value={content.missionTitle}
            onChange={e => setContent({ ...content, missionTitle: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Mission Paragraph 1</label>
          <textarea
            rows={3}
            value={content.missionParagraph1}
            onChange={e => setContent({ ...content, missionParagraph1: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Mission Paragraph 2</label>
          <textarea
            rows={3}
            value={content.missionParagraph2}
            onChange={e => setContent({ ...content, missionParagraph2: e.target.value })}
            style={inputStyle}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
          <div>
            <label style={labelStyle}>Highlight Card Title</label>
            <input
              value={content.madeInTitle}
              onChange={e => setContent({ ...content, madeInTitle: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Highlight Card Description</label>
            <input
              value={content.madeInDesc}
              onChange={e => setContent({ ...content, madeInDesc: e.target.value })}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Team Members */}
      <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Team Members ({content.team.length})</h2>
          <button
            type="button"
            onClick={() =>
              setContent({
                ...content,
                team: [...content.team, { name: 'New Member', role: 'Team Role', bio: '', emoji: '⭐' }],
              })
            }
            style={btnSecondary}
          >
            + Add Team Member
          </button>
        </div>

        {content.team.map((member, idx) => (
          <div
            key={idx}
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#061020',
              border: `1px solid ${ADMIN_THEME.borderSubtle}`,
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 1fr auto', gap: 10, alignItems: 'center' }}>
              <input
                value={member.emoji}
                onChange={e =>
                  setContent({
                    ...content,
                    team: content.team.map((m, i) => (i === idx ? { ...m, emoji: e.target.value } : m)),
                  })
                }
                style={inputStyle}
              />
              <input
                value={member.name}
                onChange={e =>
                  setContent({
                    ...content,
                    team: content.team.map((m, i) => (i === idx ? { ...m, name: e.target.value } : m)),
                  })
                }
                placeholder="Name"
                style={inputStyle}
              />
              <input
                value={member.role}
                onChange={e =>
                  setContent({
                    ...content,
                    team: content.team.map((m, i) => (i === idx ? { ...m, role: e.target.value } : m)),
                  })
                }
                placeholder="Role"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    team: content.team.filter((_, i) => i !== idx),
                  })
                }
                style={btnDanger}
              >
                Remove
              </button>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              {member.image_url ? (
                <img
                  src={member.image_url}
                  alt={member.name}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 10,
                    objectFit: 'cover',
                    flexShrink: 0,
                    border: `1px solid ${ADMIN_THEME.border}`,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 10,
                    background: 'rgba(26,111,255,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    flexShrink: 0,
                  }}
                >
                  {member.emoji}
                </div>
              )}

              <label
                style={{
                  ...btnSecondary,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: uploadingIdx === idx ? 'wait' : 'pointer',
                }}
              >
                <span>
                  {uploadingIdx === idx
                    ? 'Uploading...'
                    : member.image_url
                    ? 'Change Photo'
                    : 'Upload Team Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingIdx === idx}
                  onChange={e => handleImageUpload(idx, e.target.files?.[0])}
                  style={{ display: 'none' }}
                />
              </label>

              {member.image_url && (
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      team: content.team.map((m, i) => (i === idx ? { ...m, image_url: '' } : m)),
                    })
                  }
                  style={btnDanger}
                >
                  Remove Photo
                </button>
              )}
            </div>
            <input
              value={member.bio}
              onChange={e =>
                setContent({
                  ...content,
                  team: content.team.map((m, i) => (i === idx ? { ...m, bio: e.target.value } : m)),
                })
              }
              placeholder="Short bio..."
              style={inputStyle}
            />
          </div>
        ))}
      </div>
    </form>
  )
}
