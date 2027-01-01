'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useMusic } from '../../context/MusicContext'

interface StreamingLinks {
  spotify?: string
  apple_music?: string
  audiomack?: string
  youtube_music?: string
  boomplay?: string
  soundcloud?: string
}

interface Song {
  id: string
  title: string
  artist: string
  genre: string
  duration: string | number
  plays: number
  new_release: boolean
  hot: boolean
  published: boolean
  audio_url?: string
  cover_url?: string
  streaming_links?: StreamingLinks
  created_at: string
  updated_at: string
}

const STREAMING_PLATFORMS: {
  key: keyof StreamingLinks
  name: string
  accent: string
  icon: string
}[] = [
  { key: 'spotify', name: 'Spotify', accent: '#1DB954', icon: '🟢' },
  { key: 'apple_music', name: 'Apple Music', accent: '#FA243C', icon: '🍎' },
  { key: 'audiomack', name: 'Audiomack', accent: '#FFA200', icon: '🟠' },
  { key: 'youtube_music', name: 'YouTube Music', accent: '#FF0000', icon: '▶️' },
  { key: 'boomplay', name: 'Boomplay', accent: '#00D2FF', icon: '🔵' },
  { key: 'soundcloud', name: 'SoundCloud', accent: '#FF5500', icon: '☁️' },
]

const GENRES = [
  'ALL',
  'AFROBEATS',
  'AFROSOUNDS',
  'AFRO-RUDENESS',
  'AFRO-FUSION',
  'SOCA',
  'BUBU',
  'AFRO-POP',
  'HIP-HOP',
  'R&B',
  'DANCEHALL',
  'REGGAE',
  'AMAPIANO',
  'GOSPEL',
  'POP',
]

function normalizeGenre(value?: string): string {
  return (value || '').trim().toUpperCase().replace(/\s+/g, '-')
}

export default function MusicPage() {
  const { currentSong, isPlaying } = useMusic()
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGenre, setSelectedGenre] = useState('ALL')
  const [streamingModalSong, setStreamingModalSong] = useState<Song | null>(null)

  useEffect(() => {
    async function fetchSongs() {
      try {
        const res = await fetch('/api/songs?published=true')
        const json = await res.json()
        if (json.data) {
          setSongs(json.data)
        }
      } catch (err) {
        console.error('Error fetching songs:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchSongs()
  }, [])

  // Handle Song Click: open streaming platform options only (no preview audio)
  const handlePlayClick = (song: Song) => {
    setStreamingModalSong(song)
  }

  // Filter songs by selected genre (Music page stays numbered 1..20, separate from Rankings)
  const filteredSongs = songs.filter(s => {
    if (selectedGenre === 'ALL') return true
    return normalizeGenre(s.genre) === normalizeGenre(selectedGenre)
  })

  // Featured / Song of the Week
  const featuredSong = songs.find(s => s.hot) || songs[0] || {
    id: 'featured-default',
    title: 'Bebe',
    artist: 'Woody Astarte ft. Alabama Charm',
    genre: 'AFROBEATS',
    duration: '3:45',
    plays: 12400,
    new_release: true,
    hot: true,
    published: true,
    cover_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop',
    created_at: '',
    updated_at: '',
  }

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', paddingBottom: 100 }}>
      <style>{`
        .song-row {
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
        }
        .song-row:hover {
          background: rgba(26,111,255,0.08) !important;
          border-color: rgba(26,111,255,0.3) !important;
          transform: translateX(4px);
        }
        .play-btn {
          transition: all 0.2s ease;
        }
        .play-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 0 15px rgba(26,111,255,0.6);
        }
        .genre-btn {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .genre-btn:hover {
          background: rgba(26,111,255,0.25) !important;
          color: #fff !important;
        }
      `}</style>

      {/* Page Header */}
      <div className="ze-section-sm" style={{
        background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
        borderBottom: '1px solid rgba(26,111,255,0.2)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 12, fontWeight: 700 }}>
            LISTEN NOW
          </div>
          <h1 className="ze-page-title" style={{ fontSize: 52, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Salone Music
          </h1>
          <p style={{ fontSize: 16, color: '#6a8aaa', maxWidth: 520 }}>
            The latest and greatest hits from Sierra Leone and African artists around the globe.
          </p>
        </div>
      </div>

      {/* Genre Filter Bar */}
      <div className="ze-bar" style={{
        borderBottom: '1px solid rgba(26,111,255,0.1)',
        background: '#070f1e',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(10px)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#4a6a8a', fontWeight: 700, letterSpacing: 1, marginRight: 6 }}>
            GENRE:
          </span>
          {GENRES.map(genre => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className="genre-btn"
              style={{
                padding: '8px 20px',
                background: genre === selectedGenre ? '#1a6fff' : 'rgba(26,111,255,0.1)',
                border: genre === selectedGenre ? '1px solid #1a6fff' : '1px solid rgba(26,111,255,0.2)',
                borderRadius: 100,
                color: genre === selectedGenre ? '#fff' : '#6a8aaa',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      <div className="ze-section-sm">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>

          <div className="ze-music-grid">

            {/* Songs List Column */}
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 24,
              }}>
                <div>
                  <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0 }}>
                    Latest Releases
                  </h2>
                  <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>
                    {filteredSongs.length} {filteredSongs.length === 1 ? 'track' : 'tracks'} available
                  </div>
                </div>
                <Link href="/submit" style={{
                  padding: '10px 20px',
                  background: 'rgba(26,111,255,0.15)',
                  border: '1px solid rgba(26,111,255,0.3)',
                  borderRadius: 10,
                  color: '#7ab0ff',
                  fontSize: 12,
                  fontWeight: 700,
                  textDecoration: 'none',
                }}>
                  + Submit Song
                </Link>
              </div>

              {loading ? (
                <div style={{ padding: '40px 0', textAlign: 'center', color: '#6a8aaa' }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🎵</div>
                  Loading music track database...
                </div>
              ) : filteredSongs.length === 0 ? (
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  padding: 40,
                  textAlign: 'center',
                  color: '#6a8aaa',
                }}>
                  No songs available in this genre yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {filteredSongs.map((song, index) => {
                    const isSelected = currentSong?.id === song.id
                    const isCurrentlyPlaying = isSelected && isPlaying

                    return (
                      <div
                        key={song.id}
                        onClick={() => handlePlayClick(song)}
                        className="song-row ze-song-row"
                        style={{
                          background: isSelected ? 'rgba(26,111,255,0.14)' : 'rgba(26,111,255,0.03)',
                          border: isSelected ? '1px solid rgba(26,111,255,0.4)' : '1px solid rgba(26,111,255,0.08)',
                          borderRadius: 16,
                          padding: '14px 20px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                        }}
                      >
                        {/* Track Number (1..20) */}
                        <div style={{
                          width: 28,
                          fontSize: 13,
                          fontWeight: 700,
                          color: isSelected ? '#1a6fff' : '#3a6a9a',
                          flexShrink: 0,
                          textAlign: 'center',
                        }}>
                          {index + 1}
                        </div>

                        {/* Cover Image or Play Button */}
                        <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
                          <div style={{
                            width: 44, height: 44,
                            borderRadius: 10,
                            overflow: 'hidden',
                            background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {song.cover_url ? (
                              <img src={song.cover_url} alt={song.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span style={{ fontSize: 20 }}>🎵</span>
                            )}
                          </div>

                          {/* Overlay Play Icon */}
                          <div className="play-btn" style={{
                            position: 'absolute', inset: 0,
                            borderRadius: 10,
                            background: isCurrentlyPlaying ? 'rgba(26,111,255,0.85)' : 'rgba(5,13,26,0.6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontSize: 16, cursor: 'pointer',
                          }}>
                            {isCurrentlyPlaying ? '⏸' : '▶'}
                          </div>
                        </div>

                        {/* Song Details */}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                            <span style={{ fontSize: 15, fontWeight: 700, color: isSelected ? '#1a6fff' : '#e8f0ff' }}>
                              {song.title}
                            </span>
                            {song.new_release && (
                              <span style={{
                                background: 'rgba(26,255,111,0.15)',
                                color: '#26ff6f',
                                fontSize: 8, fontWeight: 800,
                                padding: '2px 6px', borderRadius: 4,
                                letterSpacing: 1,
                              }}>NEW</span>
                            )}
                            {song.hot && (
                              <span style={{
                                background: 'rgba(255,60,60,0.15)',
                                color: '#ff6060',
                                fontSize: 8, fontWeight: 800,
                                padding: '2px 6px', borderRadius: 4,
                              }}>HOT 🔥</span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: '#7a92b8' }}>
                            {song.artist}
                          </div>
                        </div>

                        {/* Genre Badge */}
                        <div className="ze-song-genre" style={{
                          fontSize: 10, color: '#1a6fff',
                          background: 'rgba(26,111,255,0.12)',
                          border: '1px solid rgba(26,111,255,0.2)',
                          padding: '4px 10px', borderRadius: 6,
                          fontWeight: 700, flexShrink: 0,
                        }}>
                          {song.genre}
                        </div>

                        {/* Streaming Links Indicator */}
                        <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 88 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#60a5fa' }}>
                            Stream Links ↗
                          </div>
                        </div>

                        {/* Duration */}
                        <div className="ze-song-duration" style={{
                          fontSize: 12, color: '#6a8aaa',
                          flexShrink: 0, minWidth: 40,
                          textAlign: 'right',
                        }}>
                          {song.duration}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Right Side Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

              {/* Song of the Week Card */}
              <div style={{
                background: 'linear-gradient(145deg, #0a2a5e, #081938)',
                border: '1px solid rgba(26,111,255,0.3)',
                borderRadius: 24, padding: 28,
                boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
              }}>
                <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 2, marginBottom: 16, fontWeight: 800 }}>
                  SONG OF THE WEEK 🔥
                </div>
                <div style={{
                  width: '100%', height: 180,
                  borderRadius: 16, overflow: 'hidden',
                  background: 'linear-gradient(135deg, #1a6fff22, #0a3d9e44)',
                  border: '1px solid rgba(26,111,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20, position: 'relative',
                }}>
                  {featuredSong.cover_url ? (
                    <img src={featuredSong.cover_url} alt={featuredSong.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 60 }}>🎵</span>
                  )}
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
                  {featuredSong.title}
                </h3>
                <div style={{ fontSize: 13, color: '#7ab0ff', marginBottom: 20 }}>
                  {featuredSong.artist}
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button
                    onClick={() => handlePlayClick(featuredSong as Song)}
                    style={{
                      flex: 1, padding: '14px',
                      background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                      border: 'none', borderRadius: 12,
                      color: '#fff', fontSize: 14,
                      fontWeight: 800, cursor: 'pointer',
                      fontFamily: 'inherit',
                      boxShadow: '0 4px 14px rgba(26,111,255,0.4)',
                    }}
                  >
                    {currentSong?.id === featuredSong.id && isPlaying ? '⏸ Pause' : '▶ Play Now'}
                  </button>
                </div>
              </div>

              {/* Artist Submission Banner */}
              <div style={{
                background: 'rgba(26,111,255,0.06)',
                border: '1px solid rgba(26,111,255,0.15)',
                borderRadius: 24, padding: 28,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🎤</div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 8 }}>
                  Are You An Artist?
                </h3>
                <p style={{ fontSize: 13, color: '#6a8aaa', lineHeight: 1.6, marginBottom: 20 }}>
                  Submit your music to be featured on Zero Entertainment and reach music fans across Sierra Leone.
                </p>
                <Link href="/submit" style={{
                  display: 'block',
                  padding: '12px 20px',
                  background: '#1a6fff',
                  borderRadius: 12,
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 800,
                  textDecoration: 'none',
                }}>
                  Submit Music Track
                </Link>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Streaming Platforms Modal */}
      {streamingModalSong && (
        <div
          onClick={() => setStreamingModalSong(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(3, 8, 18, 0.78)',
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
              maxWidth: 460,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.38)',
              borderRadius: 22,
              padding: 26,
              boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
              color: '#fff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    overflow: 'hidden',
                    background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {streamingModalSong.cover_url ? (
                    <img
                      src={streamingModalSong.cover_url}
                      alt={streamingModalSong.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontSize: 24 }}>🎵</span>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#58a6ff', letterSpacing: 1.5 }}>
                    STREAM THIS TRACK
                  </div>
                  <h3 style={{ fontSize: 19, fontWeight: 800, margin: '2px 0' }}>{streamingModalSong.title}</h3>
                  <div style={{ fontSize: 13, color: '#8ea8c8' }}>{streamingModalSong.artist}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStreamingModalSong(null)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: 16,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {STREAMING_PLATFORMS.filter(p => Boolean(streamingModalSong.streaming_links?.[p.key])).map(p => (
                <a
                  key={p.key}
                  href={streamingModalSong.streaming_links?.[p.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#050d1a',
                    border: `1px solid ${p.accent}55`,
                    color: '#fff',
                    textDecoration: 'none',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span>{p.icon}</span>
                    <span>Listen on {p.name}</span>
                  </span>
                  <span style={{ color: p.accent, fontSize: 13 }}>Open ↗</span>
                </a>
              ))}

              {STREAMING_PLATFORMS.every(p => !streamingModalSong.streaming_links?.[p.key]) && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    background: '#050d1a',
                    border: '1px solid rgba(26,111,255,0.18)',
                    color: '#8ea8c8',
                    fontSize: 13,
                    textAlign: 'center',
                  }}
                >
                  No streaming links have been added for this track yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}