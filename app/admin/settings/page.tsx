'use client'

import { useEffect, useState } from 'react'
import {
  ADMIN_THEME,
  adminFetch,
  btnPrimary,
  cardStyle,
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'
import type { SiteSettings } from '../../api/site-settings/route'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminFetch<{ data: SiteSettings }>('/api/site-settings')
        setSettings(res.data)
      } catch (err: any) {
        setError(err.message || 'Failed to load site settings.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!settings) return
    setSaving(true)
    setStatusMsg('')
    setError('')

    try {
      const res = await adminFetch<{ data: SiteSettings }>('/api/site-settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      })
      setSettings(res.data)
      setStatusMsg('Website controls saved and applied live!')
    } catch (err: any) {
      setError(err.message || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !settings) {
    return <div style={{ color: ADMIN_THEME.textMuted }}>Loading website controls...</div>
  }

  const sectionKeys = Object.keys(settings.sections) as Array<keyof SiteSettings['sections']>

  return (
    <form onSubmit={handleSave} style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Website Control & Settings</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Control site-wide maintenance mode, announcement banners, brand info, and active sections.
          </p>
        </div>
        <button type="submit" disabled={saving} style={btnPrimary}>
          {saving ? 'Saving...' : 'Save All Website Controls'}
        </button>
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

      {/* Maintenance & Announcement */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
        <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Site Availability (Maintenance Mode)</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={e => setSettings({ ...settings, maintenanceMode: e.target.checked })}
            />
            <span>
              Enable Maintenance Mode{' '}
              <strong style={{ color: settings.maintenanceMode ? ADMIN_THEME.warning : ADMIN_THEME.success }}>
                ({settings.maintenanceMode ? 'SITE LOCKED' : 'SITE LIVE'})
              </strong>
            </span>
          </label>
          <div>
            <label style={labelStyle}>Maintenance Message</label>
            <textarea
              rows={3}
              value={settings.maintenanceMessage}
              onChange={e => setSettings({ ...settings, maintenanceMessage: e.target.value })}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Top Announcement Banner</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settings.announcementEnabled}
              onChange={e => setSettings({ ...settings, announcementEnabled: e.target.checked })}
            />
            Show Global Announcement Bar
          </label>
          <div>
            <label style={labelStyle}>Banner Text</label>
            <input
              value={settings.announcementText}
              onChange={e => setSettings({ ...settings, announcementText: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Banner Link (optional)</label>
            <input
              value={settings.announcementLink}
              onChange={e => setSettings({ ...settings, announcementLink: e.target.value })}
              placeholder="/music"
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Brand & Hero */}
      <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Brand & Homepage Copy</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Site Name</label>
            <input
              value={settings.siteName}
              onChange={e => setSettings({ ...settings, siteName: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Tagline</label>
            <input
              value={settings.tagline}
              onChange={e => setSettings({ ...settings, tagline: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Hero Badge</label>
            <input
              value={settings.heroBadge}
              onChange={e => setSettings({ ...settings, heroBadge: e.target.value })}
              style={inputStyle}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Hero Subtitle</label>
          <textarea
            rows={2}
            value={settings.heroSubtitle}
            onChange={e => setSettings({ ...settings, heroSubtitle: e.target.value })}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Contact & Socials */}
      <div id="find-us" style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
          Contact Page (&ldquo;FIND US&rdquo;) &amp; Social Links
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>FIND US — Email</label>
            <input
              value={settings.contactEmail}
              onChange={e => setSettings({ ...settings, contactEmail: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>FIND US — WhatsApp / Phone</label>
            <input
              value={settings.contactPhone}
              onChange={e => setSettings({ ...settings, contactPhone: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>FIND US — Location</label>
            <input
              value={settings.location}
              onChange={e => setSettings({ ...settings, location: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Instagram URL</label>
            <input
              value={settings.instagramUrl}
              onChange={e => setSettings({ ...settings, instagramUrl: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Facebook URL</label>
            <input
              value={settings.facebookUrl}
              onChange={e => setSettings({ ...settings, facebookUrl: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>YouTube URL</label>
            <input
              value={settings.youtubeUrl}
              onChange={e => setSettings({ ...settings, youtubeUrl: e.target.value })}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>TikTok URL</label>
            <input
              value={settings.tiktokUrl}
              onChange={e => setSettings({ ...settings, tiktokUrl: e.target.value })}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Section Toggles */}
      <div style={{ ...cardStyle, display: 'grid', gap: 12 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Active Website Sections</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
          {sectionKeys.map(key => (
            <label
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 10,
                background: '#061020',
                border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                fontSize: 13.5,
                textTransform: 'capitalize',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={settings.sections[key]}
                onChange={e =>
                  setSettings({
                    ...settings,
                    sections: { ...settings.sections, [key]: e.target.checked },
                  })
                }
              />
              {key}
            </label>
          ))}
        </div>
      </div>
    </form>
  )
}
