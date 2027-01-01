'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

import {
  ARTIST_GENRES,
  ARTIST_SOCIAL_PLATFORMS,
  normalizeArtistGenre,
  type ArtistSocialFollowers,
  type ArtistSocialLinks,
} from '../lib/artistTypes'

export interface ArtistRecord {
  id: string
  name: string
  genre?: string | null
  location?: string | null
  bio?: string | null
  followers?: number | null
  songs?: number | null
  verified?: boolean | null
  photo_url?: string | null
  social_links?: ArtistSocialLinks
  social_followers?: ArtistSocialFollowers
  created_at?: string | null
}

function formatCompact(n?: number | null) {
  const num = Number(n) || 0
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

function ArtistAvatar({
  name,
  photoUrl,
  size = 76,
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
        borderRadius: 18,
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

export default function ArtistsClient({ artists }: { artists: ArtistRecord[] }) {
  const [selectedGenre, setSelectedGenre] = useState('ALL')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'followers' | 'verified' | 'newest' | 'az'>('followers')

  const genres = useMemo(() => {
    const set = new Set<string>(['ALL', ...ARTIST_GENRES])
    artists.forEach(a => {
      const g = normalizeArtistGenre(a.genre)
      if (g) set.add(g)
    })
    return Array.from(set)
  }, [artists])

  const genreCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: artists.length }
    for (const g of genres) {
      if (g === 'ALL') continue
      counts[g] = artists.filter(a => normalizeArtistGenre(a.genre || 'AFROBEATS') === g).length
    }
    return counts
  }, [artists, genres])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = artists.filter(a => {
      const g = normalizeArtistGenre(a.genre || 'AFROBEATS')
      const matchesGenre = selectedGenre === 'ALL' || g === selectedGenre
      const matchesQ =
        !q ||
        a.name.toLowerCase().includes(q) ||
        g.toLowerCase().includes(q) ||
        (a.location || '').toLowerCase().includes(q) ||
        (a.bio || '').toLowerCase().includes(q)
      return matchesGenre && matchesQ
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'followers') return (Number(b.followers) || 0) - (Number(a.followers) || 0)
      if (sortBy === 'verified') {
        const diff = Number(Boolean(b.verified)) - Number(Boolean(a.verified))
        return diff !== 0 ? diff : (Number(b.followers) || 0) - (Number(a.followers) || 0)
      }
      if (sortBy === 'az') return a.name.localeCompare(b.name)
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    })
  }, [artists, selectedGenre, search, sortBy])

  const verifiedCount = artists.filter(a => a.verified).length
  const spotlight =
    [...artists].sort((a, b) => (Number(b.followers) || 0) - (Number(a.followers) || 0))[0] || null

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 80 }}>
      <style>{`
        .artist-card {
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .artist-card:hover {
          transform: translateY(-5px);
          border-color: rgba(26,111,255,0.45) !important;
          box-shadow: 0 20px 50px rgba(26,111,255,0.16);
        }
      `}</style>

      {/* Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #070f1e, #0a2a5e)',
          padding: '64px 32px 48px',
          borderBottom: '1px solid rgba(26,111,255,0.2)',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#58a6ff', letterSpacing: 3, fontWeight: 800, marginBottom: 12 }}>
            DISCOVER SIERRA LEONE TALENT
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.06 }}>
                Sierra Leone Artists
              </h1>
              <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 560, margin: 0, lineHeight: 1.7 }}>
                Explore verified musicians, rising stars, and cultural voices shaping Sierra Leone entertainment.
              </p>
            </div>
            <Link
              href="/submit"
              style={{
                padding: '11px 20px',
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Submit Your Music →
            </Link>
          </div>

          {/* Stats Bar */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 28 }}>
            {[
              [artists.length, 'Total Artists'],
              [verifiedCount, 'Verified Artists'],
              [Math.max(genres.length - 1, 1), 'Genres'],
            ].map(([val, label]) => (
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
                <div style={{ fontSize: 24, fontWeight: 900, color: '#58a6ff' }}>{val}</div>
                <div style={{ fontSize: 11, color: '#8ea8c8', fontWeight: 700, letterSpacing: 0.6 }}>
                  {String(label).toUpperCase()}
                </div>
              </div>
            ))}
          </div>

          {/* Spotlight Artist */}
          {spotlight && (
            <Link
              href={`/artists/${spotlight.id}`}
              style={{
                marginTop: 28,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
                padding: 22,
                borderRadius: 20,
                background: 'rgba(5,13,26,0.85)',
                border: '1px solid rgba(26,111,255,0.34)',
                textDecoration: 'none',
                color: '#fff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 240, flex: 1 }}>
                <ArtistAvatar name={spotlight.name} photoUrl={spotlight.photo_url} size={82} />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#58a6ff', letterSpacing: 1.5, marginBottom: 4 }}>
                    ★ FEATURED ARTIST
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900 }}>
                    {spotlight.name} {spotlight.verified ? <span style={{ color: '#58a6ff', fontSize: 15 }}>✓</span> : null}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#8ea8c8', marginTop: 2 }}>
                    {(spotlight.genre || 'AFROBEATS').toUpperCase()} • {spotlight.location || 'Sierra Leone'}
                  </div>
                  {spotlight.bio && (
                    <p style={{ fontSize: 13, color: '#9bb4d4', margin: '6px 0 0', maxWidth: 560, lineHeight: 1.5 }}>
                      {spotlight.bio}
                    </p>
                  )}
                </div>
              </div>
              <span
                style={{
                  padding: '10px 18px',
                  borderRadius: 10,
                  background: '#1a6fff',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                View Artist Profile →
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* Filters & Search */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 32px 0' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 28,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {genres.map(genre => {
              const isActive = selectedGenre === genre
              const count = genreCounts[genre] ?? 0
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  style={{
                    padding: '8px 15px',
                    background: isActive ? '#1a6fff' : 'rgba(26,111,255,0.1)',
                    border: isActive
                      ? '1px solid #3b82f6'
                      : '1px solid rgba(26,111,255,0.28)',
                    borderRadius: 999,
                    color: isActive ? '#fff' : '#8ea8c8',
                    fontSize: 11.5,
                    fontWeight: 700,
                    letterSpacing: 0.7,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>{genre}</span>
                  <span
                    style={{
                      fontSize: 10,
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: isActive ? 'rgba(255,255,255,0.22)' : 'rgba(26,111,255,0.16)',
                      opacity: isActive ? 1 : 0.75,
                    }}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search artists..."
              style={{
                width: 220,
                padding: '9px 14px',
                borderRadius: 10,
                border: '1px solid rgba(26,111,255,0.28)',
                background: '#0a1628',
                color: '#fff',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                border: '1px solid rgba(26,111,255,0.28)',
                background: '#0a1628',
                color: '#fff',
                fontSize: 13,
              }}
            >
              <option value="followers">Most Followed</option>
              <option value="verified">Verified First</option>
              <option value="newest">Newest</option>
              <option value="az">Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Artists Grid */}
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '70px 24px',
              borderRadius: 20,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.18)',
              color: '#8ea8c8',
            }}
          >
            <div style={{ fontSize: 44, marginBottom: 12 }}>🎤</div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', margin: '0 0 8px' }}>
              No matching artists found
            </h2>
            <p style={{ fontSize: 14, margin: 0 }}>
              Try another genre filter or search term, or add new artists from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 22,
            }}
          >
            {filtered.map(artist => (
              <div
                key={artist.id}
                className="artist-card"
                style={{
                  background: 'linear-gradient(135deg, rgba(26,111,255,0.06), rgba(5,13,26,0.96))',
                  border: '1px solid rgba(26,111,255,0.18)',
                  borderRadius: 20,
                  padding: 24,
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {artist.verified && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      background: 'rgba(26,111,255,0.2)',
                      color: '#58a6ff',
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '4px 9px',
                      borderRadius: 999,
                      letterSpacing: 0.8,
                    }}
                  >
                    ✓ VERIFIED
                  </span>
                )}

                <div style={{ marginBottom: 16 }}>
                  <ArtistAvatar name={artist.name} photoUrl={artist.photo_url} size={74} />
                </div>

                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#fff', margin: '0 0 4px' }}>
                  {artist.name}
                </h3>
                <div style={{ fontSize: 12, color: '#58a6ff', fontWeight: 700, marginBottom: 3 }}>
                  {(artist.genre || 'AFROBEATS').toUpperCase()}
                </div>
                <div style={{ fontSize: 11.5, color: '#6a8aaa', marginBottom: 12 }}>
                  📍 {artist.location || 'Sierra Leone'}
                </div>

                <p
                  style={{
                    fontSize: 13,
                    color: '#8ea8c8',
                    lineHeight: 1.6,
                    margin: '0 0 18px',
                    flex: 1,
                  }}
                >
                  {artist.bio || 'Sierra Leone artist featured on Zero Entertainment.'}
                </p>

                <div
                  style={{
                    display: 'flex',
                    gap: 24,
                    padding: '12px 0',
                    borderTop: '1px solid rgba(26,111,255,0.1)',
                    borderBottom: '1px solid rgba(26,111,255,0.1)',
                    marginBottom: 14,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', gap: 22 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#34d399' }}>
                        {formatCompact(artist.followers)}
                      </div>
                      <div style={{ fontSize: 10, color: '#6a8aaa', fontWeight: 700 }}>FOLLOWERS</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>
                        {Number(artist.songs) || 0}
                      </div>
                      <div style={{ fontSize: 10, color: '#6a8aaa', fontWeight: 700 }}>SONGS</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {ARTIST_SOCIAL_PLATFORMS.filter(p => Boolean(artist.social_links?.[p.key])).map(p => (
                      <a
                        key={p.key}
                        href={artist.social_links?.[p.key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${artist.name} on ${p.label}`}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 7,
                          background: `${p.color}22`,
                          border: `1px solid ${p.color}55`,
                          color: '#fff',
                          fontSize: 10,
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textDecoration: 'none',
                        }}
                      >
                        {p.shortLabel}
                      </a>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/artists/${artist.id}`}
                  style={{
                    display: 'block',
                    padding: '11px 18px',
                    background: '#1a6fff',
                    borderRadius: 10,
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                    textDecoration: 'none',
                    textAlign: 'center',
                  }}
                >
                  View Profile →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
