'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

interface Article {
  id: string
  title: string
  excerpt?: string
  category?: string
  author?: string
  read_time?: string
  cover_url?: string
  hot?: boolean
  featured?: boolean
  created_at?: string
}

interface Song {
  id: string
  title: string
  artist: string
  genre?: string
  duration?: string
  plays?: number
  hot?: boolean
  new_release?: boolean
  cover_url?: string
}

interface Artist {
  id: string
  name: string
  genre?: string
  location?: string
  followers?: number
  verified?: boolean
  photo_url?: string
}

interface RankingItem {
  id: string
  position: number
  trend?: string
  song_title?: string
  cover_url?: string
  editor_note?: string
  genre?: string
  streams?: number
  weeks?: number
  artists?: {
    name?: string
    photo_url?: string
    genre?: string
    verified?: boolean
  } | null
}

export default function TrendingClient({
  articles,
  songs,
  artists,
  rankings = [],
}: {
  articles: Article[]
  songs: Song[]
  artists: Artist[]
  rankings?: RankingItem[]
}) {
  const [tab, setTab] = useState<'all' | 'stories' | 'music' | 'artists' | 'rankings'>('all')
  const [search, setSearch] = useState('')

  const q = search.trim().toLowerCase()

  const filteredArticles = useMemo(() => {
    return articles.filter(
      a =>
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.category?.toLowerCase().includes(q) ||
        a.excerpt?.toLowerCase().includes(q)
    )
  }, [articles, q])

  const filteredSongs = useMemo(() => {
    return songs.filter(
      s =>
        !q ||
        s.title?.toLowerCase().includes(q) ||
        s.artist?.toLowerCase().includes(q) ||
        s.genre?.toLowerCase().includes(q)
    )
  }, [songs, q])

  const filteredArtists = useMemo(() => {
    return artists.filter(
      a =>
        !q ||
        a.name?.toLowerCase().includes(q) ||
        a.genre?.toLowerCase().includes(q) ||
        a.location?.toLowerCase().includes(q)
    )
  }, [artists, q])

  const filteredRankings = useMemo(() => {
    return rankings.filter(
      r =>
        !q ||
        r.artists?.name?.toLowerCase().includes(q) ||
        r.song_title?.toLowerCase().includes(q) ||
        r.genre?.toLowerCase().includes(q)
    )
  }, [rankings, q])

  const spotlight = filteredArticles[0] || articles[0] || null

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff' }}>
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
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(26,111,255,0.16)',
              border: '1px solid rgba(26,111,255,0.35)',
              fontSize: 11.5,
              fontWeight: 800,
              letterSpacing: 2,
              color: '#8ec0ff',
              marginBottom: 16,
            }}
          >
            🔥 TRENDING IN SIERRA LEONE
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
              <h1 style={{ fontSize: 'clamp(34px, 5vw, 58px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.08 }}>
                What&apos;s Trending Now
              </h1>
              <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 600, margin: 0, lineHeight: 1.7 }}>
                The hottest stories, viral music releases, and rising artists making waves across Zero Entertainment.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              {[
                [articles.length, 'Hot Stories'],
                [songs.length, 'Trending Tracks'],
                [artists.length, 'Rising Artists'],
                [rankings.length, 'Top Rankings'],
              ].map(([count, label]) => (
                <div
                  key={String(label)}
                  style={{
                    padding: '12px 18px',
                    borderRadius: 14,
                    background: 'rgba(5,13,26,0.72)',
                    border: '1px solid rgba(26,111,255,0.25)',
                    minWidth: 118,
                  }}
                >
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#58a6ff' }}>{count}</div>
                  <div style={{ fontSize: 11.5, color: '#8ea8c8', fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Spotlight Card */}
          {spotlight && (
            <Link
              href={`/news/${spotlight.id}`}
              style={{
                marginTop: 34,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
                padding: 24,
                borderRadius: 22,
                background: 'rgba(5,13,26,0.82)',
                border: '1px solid rgba(26,111,255,0.32)',
                textDecoration: 'none',
                color: '#fff',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  height: 220,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #0b2452, #1a6fff33)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {spotlight.cover_url ? (
                  <img
                    src={spotlight.cover_url}
                    alt={spotlight.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: 52 }}>🔥</span>
                )}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: '#1a6fff',
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 1,
                    }}
                  >
                    #1 SPOTLIGHT
                  </span>
                  <span style={{ fontSize: 12, color: '#8ec0ff', fontWeight: 700 }}>
                    {(spotlight.category || 'NEWS').toUpperCase()}
                  </span>
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 10px', lineHeight: 1.25 }}>
                  {spotlight.title}
                </h2>
                <p style={{ fontSize: 14, color: '#8ea8c8', lineHeight: 1.65, margin: '0 0 14px' }}>
                  {spotlight.excerpt || 'Read the full trending story on Zero Entertainment.'}
                </p>
                <div style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700 }}>
                  Read Full Story →
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Filter Bar */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '32px 32px 80px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
            marginBottom: 28,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Trending' },
              { id: 'stories', label: `Hot Stories (${filteredArticles.length})` },
              { id: 'music', label: `Hot Music (${filteredSongs.length})` },
              { id: 'artists', label: `Rising Artists (${filteredArtists.length})` },
              { id: 'rankings', label: `Rankings (${filteredRankings.length})` },
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as any)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 999,
                  border: '1px solid rgba(26,111,255,0.32)',
                  background: tab === item.id ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search trending stories, songs, artists..."
            style={{
              width: '100%',
              maxWidth: 300,
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid rgba(26,111,255,0.28)',
              background: '#0a1628',
              color: '#fff',
              fontSize: 13.5,
              outline: 'none',
            }}
          />
        </div>

        {/* Hot Stories */}
        {(tab === 'all' || tab === 'stories') && (
          <div style={{ marginBottom: 48 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 18px' }}>🔥 Trending Stories</h2>
            {filteredArticles.length === 0 ? (
              <div
                style={{
                  padding: 32,
                  borderRadius: 16,
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.18)',
                  color: '#8ea8c8',
                  fontSize: 14,
                }}
              >
                No trending stories yet. Mark articles as Hot or Featured in the Admin Dashboard to showcase them here.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 20,
                }}
              >
                {filteredArticles.map((article, idx) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.id}`}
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
                    <div
                      style={{
                        height: 170,
                        background: 'linear-gradient(135deg, #0b2452, #071226)',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {article.cover_url ? (
                        <img
                          src={article.cover_url}
                          alt={article.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span style={{ fontSize: 38 }}>📰</span>
                      )}
                      <span
                        style={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: 'rgba(5,13,26,0.85)',
                          border: '1px solid rgba(26,111,255,0.45)',
                          fontSize: 11,
                          fontWeight: 800,
                          color: '#8ec0ff',
                        }}
                      >
                        #{idx + 1} • {(article.category || 'NEWS').toUpperCase()}
                      </span>
                    </div>
                    <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <h3 style={{ fontSize: 16.5, fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                        {article.title}
                      </h3>
                      <p style={{ fontSize: 13, color: '#8ea8c8', margin: 0, lineHeight: 1.55, flex: 1 }}>
                        {article.excerpt}
                      </p>
                      <div style={{ fontSize: 11.5, color: '#58a6ff', fontWeight: 700, marginTop: 6 }}>
                        {article.author || 'Zero Entertainment'} • {article.read_time || '3 min read'}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Hot Music */}
        {(tab === 'all' || tab === 'music') && (
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>🎵 Trending Music</h2>
              <Link href="/music" style={{ fontSize: 13, color: '#58a6ff', textDecoration: 'none', fontWeight: 700 }}>
                Open Music Hub →
              </Link>
            </div>
            {filteredSongs.length === 0 ? (
              <div
                style={{
                  padding: 28,
                  borderRadius: 16,
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.18)',
                  color: '#8ea8c8',
                  fontSize: 14,
                }}
              >
                No trending tracks yet.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {filteredSongs.map((song, idx) => (
                  <Link
                    key={song.id}
                    href="/music"
                    style={{
                      padding: '14px 18px',
                      borderRadius: 14,
                      background: '#0a1628',
                      border: '1px solid rgba(26,111,255,0.18)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      textDecoration: 'none',
                      color: '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 10,
                          background: 'rgba(26,111,255,0.18)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          color: '#58a6ff',
                          fontSize: 13,
                        }}
                      >
                        #{idx + 1}
                      </div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 800 }}>{song.title}</div>
                        <div style={{ fontSize: 12.5, color: '#8ea8c8' }}>
                          {song.artist} • {song.genre || 'AFROBEATS'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5, color: '#8ec0ff' }}>
                      <span>{(song.plays || 0).toLocaleString()} plays</span>
                      <span>{song.duration || '3:00'}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Rising Artists */}
        {(tab === 'all' || tab === 'artists') && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>🎤 Rising Artists</h2>
              <Link href="/artists" style={{ fontSize: 13, color: '#58a6ff', textDecoration: 'none', fontWeight: 700 }}>
                All Artists →
              </Link>
            </div>
            {filteredArtists.length === 0 ? (
              <div
                style={{
                  padding: 28,
                  borderRadius: 16,
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.18)',
                  color: '#8ea8c8',
                  fontSize: 14,
                }}
              >
                No artists published yet.
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 16,
                }}
              >
                {filteredArtists.map(artist => (
                  <Link
                    key={artist.id}
                    href="/artists"
                    style={{
                      padding: 18,
                      borderRadius: 16,
                      background: '#0a1628',
                      border: '1px solid rgba(26,111,255,0.2)',
                      textDecoration: 'none',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        background: 'rgba(26,111,255,0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        fontSize: 22,
                      }}
                    >
                      {artist.photo_url ? (
                        <img
                          src={artist.photo_url}
                          alt={artist.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        '🎤'
                      )}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 15, fontWeight: 800 }}>
                        {artist.name} {artist.verified ? '✓' : ''}
                      </div>
                      <div style={{ fontSize: 12, color: '#8ea8c8' }}>
                        {artist.genre || 'AFROBEATS'} • {(artist.followers || 0).toLocaleString()} followers
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Top Rankings Section */}
        {(tab === 'all' || tab === 'rankings') && (
          <div style={{ marginTop: 48 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>🏆 Top Rankings</h2>
              <Link href="/rankings" style={{ fontSize: 13, color: '#58a6ff', textDecoration: 'none', fontWeight: 700 }}>
                Full Chart →
              </Link>
            </div>
            {filteredRankings.length === 0 ? (
              <div
                style={{
                  padding: 28,
                  borderRadius: 16,
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.18)',
                  color: '#8ea8c8',
                  fontSize: 14,
                }}
              >
                No rankings published yet. Add chart entries in the Admin Dashboard under Top Rankings.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {filteredRankings.map((item, idx) => {
                  const pos = item.position || idx + 1
                  const artistLabel = item.artists?.name || 'Unknown Artist'
                  const thumb = item.cover_url || item.artists?.photo_url
                  const rankColor =
                    pos === 1 ? '#facc15' : pos === 2 ? '#e2e8f0' : pos === 3 ? '#f59e0b' : '#58a6ff'
                  const trend = (item.trend || 'stable').toLowerCase()
                  const trendLabel =
                    trend === 'up' ? '▲ UP' : trend === 'down' ? '▼ DOWN' : trend === 'new' ? '★ NEW' : '• STEADY'
                  const trendColor =
                    trend === 'up' ? '#34d399' : trend === 'down' ? '#f87171' : trend === 'new' ? '#7ab8ff' : '#94a3b8'

                  return (
                    <Link
                      key={item.id || pos}
                      href="/rankings"
                      style={{
                        padding: '14px 18px',
                        borderRadius: 14,
                        background: pos === 1 ? 'rgba(26,111,255,0.1)' : '#0a1628',
                        border: pos === 1 ? '1px solid rgba(250,204,21,0.35)' : '1px solid rgba(26,111,255,0.2)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 14,
                        textDecoration: 'none',
                        color: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 200, flex: 1 }}>
                        <div style={{ width: 32, fontSize: 20, fontWeight: 900, color: rankColor, textAlign: 'center' }}>
                          #{pos}
                        </div>
                        <div
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: 10,
                            overflow: 'hidden',
                            background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            fontWeight: 900,
                            fontSize: 18,
                          }}
                        >
                          {thumb ? (
                            <img src={thumb} alt={item.song_title || artistLabel} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            artistLabel.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                            {item.song_title || artistLabel}
                            {item.artists?.verified ? (
                              <span style={{ color: '#58a6ff', marginLeft: 6, fontSize: 12 }}>✓</span>
                            ) : null}
                          </div>
                          <div style={{ fontSize: 12.5, color: '#8ea8c8' }}>
                            {item.song_title ? `${artistLabel} • ` : ''}
                            {(item.genre || item.artists?.genre || 'AFROBEATS').toUpperCase()}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12.5 }}>
                        <span style={{ color: trendColor, fontWeight: 800 }}>{trendLabel}</span>
                        <span style={{ color: '#cfe0ff', fontWeight: 700 }}>
                          {(item.streams || 0).toLocaleString()} streams
                        </span>
                        <span style={{ color: '#8ea8c8' }}>{item.weeks || 1} wks</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
