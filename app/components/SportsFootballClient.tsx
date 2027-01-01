'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { FootballHubData, LineupPlayer, SLPLClub } from '../lib/footballTypes'
import type { SportsPostRecord } from '../lib/sportsStore'

function ClubCrest({
  club,
  size = 64,
}: {
  club: SLPLClub
  size?: number
}) {
  if (club.badge_url) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 16,
          overflow: 'hidden',
          background: '#050d1a',
          border: `2px solid ${club.colors[0]}`,
          flexShrink: 0,
        }}
      >
        <img
          src={club.badge_url}
          alt={`${club.name} badge`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    )
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '18px 18px 28px 28px',
        background: `linear-gradient(145deg, ${club.colors[0]}, ${club.colors[1]})`,
        border: '2px solid rgba(255,255,255,0.45)',
        boxShadow: `0 8px 22px ${club.colors[0]}44`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 900,
        fontSize: Math.round(size * 0.28),
        color: '#fff',
        textShadow: '0 2px 6px rgba(0,0,0,0.65)',
        flexShrink: 0,
        letterSpacing: 0.5,
      }}
    >
      {club.shortName}
    </div>
  )
}

function PitchFormation({ players }: { players: LineupPlayer[] }) {
  const gk = players.filter(p => p.position === 'GK')
  const df = players.filter(p => p.position === 'DF')
  const mf = players.filter(p => p.position === 'MF')
  const fw = players.filter(p => p.position === 'FW')

  const rows = [fw, mf, df, gk]

  return (
    <div
      style={{
        borderRadius: 22,
        padding: '24px 16px',
        background:
          'repeating-linear-gradient(0deg, rgba(22,163,74,0.22) 0px, rgba(22,163,74,0.22) 48px, rgba(21,128,61,0.26) 48px, rgba(21,128,61,0.26) 96px), #0a2e1a',
        border: '2px solid rgba(74,222,128,0.38)',
        position: 'relative',
        display: 'grid',
        gap: 22,
      }}
    >
      {/* Center line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          height: 1,
          background: 'rgba(255,255,255,0.18)',
          pointerEvents: 'none',
        }}
      />

      {rows.map((row, rIdx) => (
        <div
          key={rIdx}
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {row.map(player => (
            <div
              key={`${player.number}-${player.name}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                minWidth: 74,
                maxWidth: 100,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background:
                    player.position === 'GK'
                      ? 'linear-gradient(135deg, #facc15, #ca8a04)'
                      : 'linear-gradient(135deg, #16a34a, #1a6fff)',
                  border: '2px solid #fff',
                  color: player.position === 'GK' ? '#050d1a' : '#fff',
                  fontWeight: 900,
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.45)',
                }}
              >
                {player.number}
              </div>
              <div
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  background: 'rgba(5,13,26,0.85)',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#fff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 100,
                }}
              >
                {player.name.split(' ').slice(-1)[0]}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function SportsFootballClient({
  hub,
  posts,
}: {
  hub: FootballHubData
  posts: SportsPostRecord[]
}) {
  const [selectedClub, setSelectedClub] = useState<SLPLClub | null>(null)
  const [cityFilter, setCityFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const cities = useMemo(() => {
    const set = new Set<string>(['ALL'])
    hub.clubs.forEach(c => {
      if (c.city) set.add(c.city)
    })
    return Array.from(set)
  }, [hub.clubs])

  const filteredClubs = useMemo(() => {
    const q = search.trim().toLowerCase()
    return hub.clubs.filter(c => {
      const matchesCity = cityFilter === 'ALL' || c.city === cityFilter
      const matchesQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.shortName.toLowerCase().includes(q)
      return matchesCity && matchesQ
    })
  }, [hub.clubs, cityFilter, search])

  return (
    <main style={{ minHeight: '100vh', background: '#050d1a', color: '#fff', paddingBottom: 90 }}>
      <style>{`
        .club-card {
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
        }
        .club-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.5) !important;
          box-shadow: 0 16px 38px rgba(26,111,255,0.18);
        }
      `}</style>

      {/* Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 18%, rgba(22,163,74,0.22), transparent 55%), linear-gradient(135deg, #060f20, #0a224d)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '64px 32px 44px',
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
              background: 'rgba(22,163,74,0.18)',
              border: '1px solid rgba(74,222,128,0.38)',
              color: '#86efac',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            ⚽ SIERRA LEONE FOOTBALL HUB • NATIONAL TEAM &amp; SLPL
          </div>

          <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.06 }}>
            Sierra Leone Football
          </h1>
          <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 640, margin: '0 0 26px', lineHeight: 1.7 }}>
            Official Leone Stars National Team Starting XI, all 20 Sierra Leone Premier League clubs with interactive squad profiles, and the latest Salone football news.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <a
              href="#leone-stars"
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                background: 'rgba(22,163,74,0.2)',
                border: '1px solid rgba(74,222,128,0.38)',
                color: '#dcfce7',
                fontSize: 12.5,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              🇸🇱 Leone Stars Starting XI
            </a>
            <a
              href="#slpl-clubs"
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                background: 'rgba(26,111,255,0.16)',
                border: '1px solid rgba(26,111,255,0.35)',
                color: '#dbeafe',
                fontSize: 12.5,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              🏆 20 SLPL Clubs
            </a>
            <a
              href="#football-news"
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.14)',
                color: '#cbd5e1',
                fontSize: 12.5,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              📰 Football News
            </a>
          </div>
        </div>
      </section>

      {/* 1. Leone Stars Starting XI */}
      <section id="leone-stars" style={{ maxWidth: 1240, margin: '0 auto', padding: '52px 32px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#4ade80', marginBottom: 6 }}>
              🇸🇱 NATIONAL TEAM • {hub.nationalTeam.nickname.toUpperCase()}
            </div>
            <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
              {hub.nationalTeam.name} — Starting XI
            </h2>
          </div>
          <div style={{ fontSize: 13, color: '#9ec0ff', fontWeight: 600 }}>
            Coach: <strong>{hub.nationalTeam.coach}</strong> • Formation: <strong>{hub.nationalTeam.formation}</strong>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 24,
            alignItems: 'start',
          }}
        >
          <PitchFormation players={hub.nationalTeam.startingXI} />

          <div
            style={{
              background: '#081224',
              border: '1px solid rgba(26,111,255,0.22)',
              borderRadius: 20,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '14px 18px',
                background: '#0b1930',
                borderBottom: '1px solid rgba(26,111,255,0.18)',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 1,
                color: '#8ec0ff',
              }}
            >
              STARTING LINEUP ({hub.nationalTeam.formation})
            </div>
            {hub.nationalTeam.startingXI.map((player, idx) => (
              <div
                key={`${player.number}-${player.name}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '11px 18px',
                  borderBottom:
                    idx < hub.nationalTeam.startingXI.length - 1
                      ? '1px solid rgba(255,255,255,0.06)'
                      : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 26, fontWeight: 900, color: '#58a6ff', fontSize: 14 }}>
                    {player.number}
                  </span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{player.name}</div>
                    {player.club && (
                      <div style={{ fontSize: 11.5, color: '#7c99ba' }}>{player.club}</div>
                    )}
                  </div>
                </div>
                <span
                  style={{
                    padding: '3px 9px',
                    borderRadius: 6,
                    background:
                      player.position === 'GK'
                        ? 'rgba(250,204,21,0.18)'
                        : 'rgba(26,111,255,0.16)',
                    color: player.position === 'GK' ? '#fde047' : '#9ec0ff',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {player.position}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Sierra Leone Premier League — 20 Clubs */}
      <section id="slpl-clubs" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
              🏆 SIERRA LEONE PREMIER LEAGUE
            </div>
            <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
              20 Premier League Clubs
            </h2>
            <p style={{ fontSize: 13.5, color: '#8ea8c8', margin: '4px 0 0' }}>
              Tap any club badge to view the club bio, home stadium, and Starting XI.
            </p>
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search club or city..."
            style={{
              width: '100%',
              maxWidth: 250,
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

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {cities.map(city => (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                border: '1px solid rgba(26,111,255,0.3)',
                background: cityFilter === city ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {city}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          {filteredClubs.map(club => (
            <button
              key={club.id}
              type="button"
              onClick={() => setSelectedClub(club)}
              className="club-card"
              style={{
                textAlign: 'left',
                padding: 18,
                borderRadius: 18,
                background: '#0a1628',
                border: '1px solid rgba(26,111,255,0.2)',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <ClubCrest club={club} size={68} />
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 15.5, fontWeight: 800 }}>{club.name}</div>
                <div style={{ fontSize: 12, color: '#8ea8c8', marginTop: 2 }}>
                  📍 {club.city} • Est. {club.founded}
                </div>
                <div style={{ fontSize: 11.5, color: '#58a6ff', fontWeight: 700, marginTop: 8 }}>
                  Tap for Bio &amp; Starting XI →
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Football News */}
      <section id="football-news" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
            MATCH REPORTS &amp; TRANSFERS
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
            Latest Sierra Leone Football News
          </h2>
        </div>

        {posts.length === 0 ? (
          <div
            style={{
              padding: 36,
              borderRadius: 18,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.18)',
              textAlign: 'center',
              color: '#8ea8c8',
              fontSize: 14,
            }}
          >
            No football news articles posted yet. Post match updates from Admin → Sports.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 22,
            }}
          >
            {posts.map(post => (
              <Link
                key={post.id}
                href={`/sports/${post.id}`}
                className="club-card"
                style={{
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.2)',
                  borderRadius: 18,
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {post.image_url && (
                  <div style={{ height: 185, overflow: 'hidden' }}>
                    <img
                      src={post.image_url}
                      alt={post.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </div>
                )}
                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#58a6ff' }}>
                    ⚽ FOOTBALL
                  </span>
                  <h3 style={{ fontSize: 17.5, fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                    {post.title}
                  </h3>
                  <p style={{ fontSize: 13, color: '#8ea8c8', margin: 0, lineHeight: 1.6, flex: 1 }}>
                    {post.excerpt || post.content?.slice(0, 120)}
                  </p>
                  <div style={{ fontSize: 12, color: '#58a6ff', fontWeight: 700, marginTop: 4 }}>
                    Read Story →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Club Bio & Starting XI Modal */}
      {selectedClub && (
        <div
          onClick={() => setSelectedClub(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(3,8,18,0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 620,
              maxHeight: '88vh',
              overflowY: 'auto',
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.4)',
              borderRadius: 24,
              padding: 26,
              color: '#fff',
              boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <ClubCrest club={selectedClub} size={72} />
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 900, margin: 0 }}>{selectedClub.name}</h3>
                  <div style={{ fontSize: 13, color: '#8ec0ff', marginTop: 4 }}>
                    📍 {selectedClub.city} • 🏟️ {selectedClub.stadium} • Est. {selectedClub.founded}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClub(null)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.16)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: 16,
                }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                padding: 16,
                borderRadius: 14,
                background: '#050d1a',
                border: '1px solid rgba(26,111,255,0.18)',
                marginBottom: 20,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, color: '#58a6ff', letterSpacing: 1.2, marginBottom: 6 }}>
                CLUB BIO
              </div>
              <p style={{ fontSize: 13.5, color: '#cfe0ff', lineHeight: 1.65, margin: 0 }}>
                {selectedClub.bio}
              </p>
            </div>

            <div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#58a6ff', letterSpacing: 1.2, marginBottom: 10 }}>
                STARTING XI
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                {selectedClub.startingXI.map(p => (
                  <div
                    key={`${p.number}-${p.name}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '9px 14px',
                      borderRadius: 10,
                      background: '#050d1a',
                      border: '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ width: 24, fontWeight: 900, color: '#58a6ff' }}>{p.number}</span>
                      <span style={{ fontSize: 13.5, fontWeight: 700 }}>{p.name}</span>
                    </div>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: p.position === 'GK' ? 'rgba(250,204,21,0.18)' : 'rgba(26,111,255,0.16)',
                        color: p.position === 'GK' ? '#fde047' : '#9ec0ff',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {p.position}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
