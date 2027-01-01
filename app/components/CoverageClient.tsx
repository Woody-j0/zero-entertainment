'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { CoverageItem } from '../lib/coverageTypes'

export default function CoverageClient({ items }: { items: CoverageItem[] }) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'captured' | 'booked'>('all')
  const [settingFilter, setSettingFilter] = useState<'ALL' | 'Outdoor' | 'Indoor' | 'Hybrid'>('ALL')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter(item => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter
      const matchesSetting = settingFilter === 'ALL' || item.setting === settingFilter
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.client_name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      return matchesStatus && matchesSetting && matchesQ
    })
  }, [items, statusFilter, settingFilter, search])

  const capturedCount = items.filter(i => i.status === 'captured').length
  const bookedCount = items.filter(i => i.status === 'booked').length
  const featured = filtered.find(i => i.featured) || filtered[0] || null

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 80 }}>
      {/* Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #060f20, #0a224d)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '64px 32px 48px',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 14px',
              borderRadius: 999,
              background: 'rgba(26,111,255,0.16)',
              border: '1px solid rgba(26,111,255,0.38)',
              color: '#8ec0ff',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            📸 FIELD &amp; EVENT COVERAGE • INDOOR &amp; OUTDOOR
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
            }}
          >
            <div>
              <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.06 }}>
                Zero Entertainment Coverage
              </h1>
              <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 640, margin: 0, lineHeight: 1.7 }}>
                Live moments captured by our media team across concerts, promotions, outdoor interviews, and indoor events — plus upcoming shows and events where Zero Entertainment is officially booked.
              </p>
            </div>

            <Link
              href="/services"
              style={{
                padding: '12px 22px',
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 13.5,
                fontWeight: 700,
                boxShadow: '0 8px 24px rgba(26,111,255,0.35)',
              }}
            >
              Book Zero Coverage →
            </Link>
          </div>

          {/* Stats Strip */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 28 }}>
            {[
              [items.length, 'Total Coverage'],
              [capturedCount, 'Captured Events'],
              [bookedCount, 'Booked & Upcoming'],
            ].map(([count, label]) => (
              <div
                key={String(label)}
                style={{
                  padding: '12px 20px',
                  borderRadius: 14,
                  background: 'rgba(5,13,26,0.72)',
                  border: '1px solid rgba(26,111,255,0.25)',
                  minWidth: 140,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 900, color: '#58a6ff' }}>{count}</div>
                <div style={{ fontSize: 11.5, color: '#8ea8c8', fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Featured Highlight */}
          {featured && (
            <div
              style={{
                marginTop: 32,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
                padding: 24,
                borderRadius: 22,
                background: 'rgba(5,13,26,0.85)',
                border: '1px solid rgba(26,111,255,0.34)',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  height: 240,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #0b2452, #1a6fff33)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {featured.image_url ? (
                  <img
                    src={featured.image_url}
                    alt={featured.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: 56 }}>📸</span>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: featured.status === 'booked' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)',
                      color: featured.status === 'booked' ? '#fcd34d' : '#6ee7b7',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {featured.status === 'booked' ? '📅 BOOKED / UPCOMING' : '📸 CAPTURED'}
                  </span>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(26,111,255,0.2)',
                      color: '#8ec0ff',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {featured.setting.toUpperCase()} • {featured.category.toUpperCase()}
                  </span>
                </div>

                <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 10px', lineHeight: 1.25 }}>
                  {featured.title}
                </h2>
                <p style={{ fontSize: 14, color: '#8ea8c8', lineHeight: 1.65, margin: '0 0 14px' }}>
                  {featured.summary}
                </p>
                <div style={{ fontSize: 12.5, color: '#9ec0ff', marginBottom: 14 }}>
                  📍 {featured.location}
                  {featured.event_date ? ` • 🗓️ ${featured.event_date}` : ''}
                  {featured.client_name ? ` • 🤝 ${featured.client_name}` : ''}
                </div>

                {featured.video_url && (
                  <a
                    href={featured.video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      padding: '9px 16px',
                      borderRadius: 9,
                      background: '#1a6fff',
                      color: '#fff',
                      fontSize: 12.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Watch Recap Video ↗
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filters & Coverage Grid */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '32px 32px 0' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 26,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `All (${items.length})` },
              { id: 'captured', label: `Captured (${capturedCount})` },
              { id: 'booked', label: `Booked & Upcoming (${bookedCount})` },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id as any)}
                style={{
                  padding: '8px 15px',
                  borderRadius: 999,
                  border: '1px solid rgba(26,111,255,0.32)',
                  background: statusFilter === tab.id ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                  color: '#fff',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}

            {(['ALL', 'Outdoor', 'Indoor', 'Hybrid'] as const).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setSettingFilter(s)}
                style={{
                  padding: '8px 13px',
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.12)',
                  background: settingFilter === s ? 'rgba(26,111,255,0.28)' : 'transparent',
                  color: settingFilter === s ? '#fff' : '#8ea8c8',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s === 'ALL' ? 'All Settings' : s}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search event, location, client..."
            style={{
              width: '100%',
              maxWidth: 280,
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid rgba(26,111,255,0.28)',
              background: '#0a1628',
              color: '#fff',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              padding: 48,
              borderRadius: 18,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.18)',
              textAlign: 'center',
              color: '#8ea8c8',
              fontSize: 14,
            }}
          >
            No coverage posts yet. Captured events and booked appearances posted from the Admin Dashboard will appear here.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 22,
            }}
          >
            {filtered.map(item => (
              <div
                key={item.id}
                style={{
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.22)',
                  borderRadius: 18,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    height: 195,
                    background: 'linear-gradient(135deg, #0b2452, #071226)',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontSize: 44 }}>
                      {item.status === 'booked' ? '📅' : '📸'}
                    </span>
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background:
                        item.status === 'booked'
                          ? 'rgba(245,158,11,0.9)'
                          : 'rgba(16,185,129,0.9)',
                      color: '#050d1a',
                      fontSize: 10.5,
                      fontWeight: 800,
                    }}
                  >
                    {item.status === 'booked' ? 'BOOKED' : 'CAPTURED'}
                  </span>
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      padding: '4px 9px',
                      borderRadius: 999,
                      background: 'rgba(5,13,26,0.85)',
                      border: '1px solid rgba(26,111,255,0.4)',
                      color: '#9ec0ff',
                      fontSize: 10.5,
                      fontWeight: 700,
                    }}
                  >
                    {item.setting}
                  </span>
                </div>

                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, color: '#58a6ff', fontWeight: 700 }}>
                    {item.category.toUpperCase()}
                  </div>
                  <h3 style={{ fontSize: 17.5, fontWeight: 800, margin: 0, lineHeight: 1.3 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 13, color: '#8ea8c8', margin: 0, lineHeight: 1.6, flex: 1 }}>
                    {item.summary}
                  </p>
                  <div style={{ fontSize: 12, color: '#9ec0ff', marginTop: 6 }}>
                    📍 {item.location}
                    {item.event_date ? ` • 🗓️ ${item.event_date}` : ''}
                  </div>
                  {item.client_name && (
                    <div style={{ fontSize: 12, color: '#6a8aaa' }}>
                      Client / Host: {item.client_name}
                    </div>
                  )}
                  {item.video_url && (
                    <a
                      href={item.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        marginTop: 8,
                        display: 'inline-block',
                        padding: '8px 12px',
                        borderRadius: 8,
                        background: 'rgba(26,111,255,0.16)',
                        border: '1px solid rgba(26,111,255,0.35)',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 700,
                        textDecoration: 'none',
                        textAlign: 'center',
                      }}
                    >
                      Watch Video / Recap ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
