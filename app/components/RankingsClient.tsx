'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface RankingEntry {
  id: string
  position: number
  trend: string
  song_title?: string | null
  cover_url?: string | null
  editor_note?: string | null
  genre?: string | null
  streams?: number | null
  weeks?: number | null
  artists?: {
    name?: string | null
    photo_url?: string | null
    genre?: string | null
    verified?: boolean | null
    location?: string | null
  } | null
}

function formatStreams(n?: number | null) {
  const num = Number(n) || 0
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

function TrendBadge({ trend }: { trend?: string }) {
  const t = (trend || 'stable').toLowerCase()
  if (t === 'up') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 999,
          background: 'rgba(16,185,129,0.14)',
          border: '1px solid rgba(16,185,129,0.35)',
          color: '#34d399',
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        ▲ UP
      </span>
    )
  }
  if (t === 'down') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 999,
          background: 'rgba(239,68,68,0.14)',
          border: '1px solid rgba(239,68,68,0.35)',
          color: '#f87171',
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        ▼ DOWN
      </span>
    )
  }
  if (t === 'new') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 9px',
          borderRadius: 999,
          background: 'rgba(26,111,255,0.2)',
          border: '1px solid rgba(26,111,255,0.45)',
          color: '#7ab8ff',
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        ★ NEW
      </span>
    )
  }
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 9px',
        borderRadius: 999,
        background: 'rgba(148,163,184,0.12)',
        border: '1px solid rgba(148,163,184,0.25)',
        color: '#94a3b8',
        fontSize: 11,
        fontWeight: 700,
      }}
    >
      • STEADY
    </span>
  )
}

function ArtistAvatar({
  name,
  photoUrl,
  size = 52,
}: {
  name: string
  photoUrl?: string | null
  size?: number
}) {
  const initial = (name || 'A').trim().charAt(0).toUpperCase()
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        flexShrink: 0,
        background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
        border: '2px solid rgba(90,155,255,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 900,
        fontSize: Math.round(size * 0.4),
        color: '#fff',
      }}
    >
      {photoUrl ? (
        <img
          src={photoUrl}
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      ) : (
        initial
      )}
    </div>
  )
}

export default function RankingsClient({ rankings }: { rankings: RankingEntry[] }) {
  const [genreFilter, setGenreFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const genres = useMemo(() => {
    const set = new Set<string>(['ALL'])
    rankings.forEach(r => {
      const g = (r.genre || r.artists?.genre || '').toUpperCase().trim()
      if (g) set.add(g)
    })
    return Array.from(set)
  }, [rankings])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rankings.filter(r => {
      const g = (r.genre || r.artists?.genre || 'AFROBEATS').toUpperCase()
      const matchesGenre = genreFilter === 'ALL' || g === genreFilter
      const name = (r.artists?.name || '').toLowerCase()
      const note = (r.editor_note || '').toLowerCase()
      const matchesQ = !q || name.includes(q) || note.includes(q) || g.toLowerCase().includes(q)
      return matchesGenre && matchesQ
    })
  }, [rankings, genreFilter, search])

  const leader = rankings[0] || null

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 80 }}>
      {/* Chart Header */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 15%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #060f20, #0a224d)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '60px 32px 44px',
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 13px',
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
            🏆 OFFICIAL CHARTS • UPDATED WEEKLY
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: 900, margin: '0 0 10px', lineHeight: 1.06 }}>
                Zero Power Rankings
              </h1>
              <p style={{ fontSize: 15.5, color: '#8ea8c8', maxWidth: 580, margin: 0, lineHeight: 1.65 }}>
                The official Sierra Leone artist &amp; music power chart — ranked by streams, momentum, and editorial impact.
              </p>
            </div>

            <Link
              href="/music"
              style={{
                padding: '11px 18px',
                borderRadius: 10,
                background: 'rgba(26,111,255,0.16)',
                border: '1px solid rgba(26,111,255,0.38)',
                color: '#cfe0ff',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Listen on Music Hub →
            </Link>
          </div>

          {/* #1 Chart Leader Spotlight */}
          {leader && (
            <div
              style={{
                marginTop: 32,
                padding: 24,
                borderRadius: 20,
                background: 'linear-gradient(135deg, rgba(10,22,42,0.94), rgba(14,34,70,0.9))',
                border: '1px solid rgba(250,204,21,0.38)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flex: 1, minWidth: 260 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 14,
                    background: 'linear-gradient(135deg, #facc15, #ca8a04)',
                    color: '#050d1a',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: 10, letterSpacing: 1 }}>NO.</span>
                  <span style={{ fontSize: 24, lineHeight: 1 }}>1</span>
                </div>

                <ArtistAvatar
                  name={leader.song_title || leader.artists?.name || 'Artist'}
                  photoUrl={leader.cover_url || leader.artists?.photo_url}
                  size={74}
                />

                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.8, color: '#facc15', marginBottom: 4 }}>
                    CHART LEADER THIS WEEK
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 900 }}>
                    {leader.song_title || leader.artists?.name || 'Unknown Artist'}
                    {leader.artists?.verified ? (
                      <span style={{ color: '#58a6ff', marginLeft: 8, fontSize: 16 }}>✓</span>
                    ) : null}
                  </div>
                  {leader.song_title && (
                    <div style={{ fontSize: 14, color: '#cfe0ff', fontWeight: 600, marginTop: 2 }}>
                      {leader.artists?.name || 'Unknown Artist'}
                    </div>
                  )}
                  {leader.editor_note && (
                    <div style={{ fontSize: 13.5, color: '#9bb4d4', marginTop: 4 }}>
                      &ldquo;{leader.editor_note}&rdquo;
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#8ea8c8', fontWeight: 700 }}>STREAMS</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#fff' }}>
                    {formatStreams(leader.streams)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#8ea8c8', fontWeight: 700 }}>WEEKS</div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#fff' }}>{leader.weeks || 1}</div>
                </div>
                <TrendBadge trend={leader.trend} />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filter + Chart Table */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 32px 0' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {genres.map(g => (
              <button
                key={g}
                type="button"
                onClick={() => setGenreFilter(g)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: '1px solid rgba(26,111,255,0.32)',
                  background: genreFilter === g ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {g}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search artist or genre..."
            style={{
              width: '100%',
              maxWidth: 260,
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

        {/* Chart Table */}
        <div
          className="ze-rankings-scroll"
          style={{
            background: '#081224',
            border: '1px solid rgba(26,111,255,0.22)',
            borderRadius: 18,
          }}
        >
          {/* Table Header */}
          <div
            className="ze-rankings-row"
            style={{
              display: 'grid',
              gridTemplateColumns: '70px 100px minmax(220px, 1fr) 130px 110px 80px',
              gap: 12,
              padding: '13px 20px',
              background: '#0b1930',
              borderBottom: '1px solid rgba(26,111,255,0.18)',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1.2,
              color: '#7c99ba',
            }}
          >
            <div>RANK</div>
            <div>TREND</div>
            <div>ARTIST</div>
            <div>GENRE</div>
            <div style={{ textAlign: 'right' }}>STREAMS</div>
            <div style={{ textAlign: 'right' }}>WKS</div>
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#7c99ba', fontSize: 14 }}>
              No rankings available for this filter.
            </div>
          ) : (
            filtered.map((item, index) => {
              const rankNum = item.position || index + 1
              const artistName = item.artists?.name || 'Unknown Artist'
              const genre = (item.genre || item.artists?.genre || 'AFROBEATS').toUpperCase()
              const rankColor =
                rankNum === 1
                  ? '#facc15'
                  : rankNum === 2
                  ? '#e2e8f0'
                  : rankNum === 3
                  ? '#f59e0b'
                  : '#58a6ff'

              return (
                <div
                  key={item.id || rankNum}
                  className="ze-rankings-row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '70px 100px minmax(220px, 1fr) 130px 110px 80px',
                    gap: 12,
                    padding: '16px 20px',
                    alignItems: 'center',
                    borderBottom:
                      index < filtered.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                    background: rankNum === 1 ? 'rgba(26,111,255,0.06)' : 'transparent',
                  }}
                >
                  <div style={{ fontSize: 24, fontWeight: 900, color: rankColor }}>
                    {rankNum}
                  </div>

                  <div>
                    <TrendBadge trend={item.trend} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                    <ArtistAvatar
                      name={item.song_title || artistName}
                      photoUrl={item.cover_url || item.artists?.photo_url}
                      size={48}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: '#fff',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.song_title || artistName}
                        {item.artists?.verified ? (
                          <span style={{ color: '#58a6ff', marginLeft: 6, fontSize: 13 }}>✓</span>
                        ) : null}
                      </div>
                      {(item.song_title || item.editor_note) && (
                        <div
                          style={{
                            fontSize: 12.5,
                            color: '#8ea8c8',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            marginTop: 2,
                          }}
                        >
                          {item.song_title ? `${artistName}${item.editor_note ? ` — ${item.editor_note}` : ''}` : item.editor_note}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '4px 10px',
                        borderRadius: 6,
                        background: 'rgba(26,111,255,0.12)',
                        border: '1px solid rgba(26,111,255,0.24)',
                        color: '#9ec0ff',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {genre}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: 14.5, fontWeight: 800, color: '#e2e8f0' }}>
                    {formatStreams(item.streams)}
                  </div>

                  <div style={{ textAlign: 'right', fontSize: 13.5, fontWeight: 700, color: '#8ea8c8' }}>
                    {item.weeks || 1}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>
    </div>
  )
}
