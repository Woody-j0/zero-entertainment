'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useMusic } from '../../context/MusicContext'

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
  created_at: string
  updated_at: string
}

const GENRES = ['ALL', 'AFROBEATS', 'HIP-HOP', 'R&B', 'AFRO-FUSION', 'REGGAE', 'POP', 'DANCEHALL']

const SAMPLE_AUDIO_FALLBACKS = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
]

export default function MusicPage() {
  const { currentSong, isPlaying, playSong, togglePlay } = useMusic()
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGenre, setSelectedGenre] = useState('ALL')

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

  // Handle Play Song Click
  const handlePlayClick = (song: Song) => {
    const audioUrl = song.audio_url || SAMPLE_AUDIO_FALLBACKS[Math.abs(song.title.length) % SAMPLE_AUDIO_FALLBACKS.length]
    const songPayload = {
      id: song.id,
      title: song.title,
      artist: song.artist,
      cover_url: song.cover_url || '',
      audio_url: audioUrl,
    }

    if (currentSong?.id === song.id) {
      togglePlay()
    } else {
      const formattedQueue = filteredSongs.map(s => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        cover_url: s.cover_url || '',
        audio_url: s.audio_url || SAMPLE_AUDIO_FALLBACKS[Math.abs(s.title.length) % SAMPLE_AUDIO_FALLBACKS.length],
      }))
      playSong(songPayload, formattedQueue)
    }
  }

  // Filter songs by selected genre
  const filteredSongs = songs.filter(s => {
    if (selectedGenre === 'ALL') return true
    return s.genre?.toUpperCase() === selectedGenre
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
    audio_url: SAMPLE_AUDIO_FALLBACKS[0],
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
      <div style={{
        background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
        padding: '60px 40px',
        borderBottom: '1px solid rgba(26,111,255,0.2)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 12, fontWeight: 700 }}>
            LISTEN NOW
          </div>
          <h1 style={{ fontSize: 52, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Salone Music
          </h1>
          <p style={{ fontSize: 16, color: '#6a8aaa', maxWidth: 520 }}>
            The latest and greatest hits from Sierra Leone and African artists around the globe.
          </p>
        </div>
      </div>

      {/* Genre Filter Bar */}
      <div style={{
        padding: '20px 40px',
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

      <div style={{ padding: '60px 40px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 36 }}>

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
                        className="song-row"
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
                        {/* Track Number */}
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
                        <div style={{
                          fontSize: 10, color: '#1a6fff',
                          background: 'rgba(26,111,255,0.12)',
                          border: '1px solid rgba(26,111,255,0.2)',
                          padding: '4px 10px', borderRadius: 6,
                          fontWeight: 700, flexShrink: 0,
                        }}>
                          {song.genre}
                        </div>

                        {/* Plays */}
                        <div style={{ textAlign: 'right', flexShrink: 0, minWidth: 60 }}>
                          <div style={{ fontSize: 12, fontWeight: 700, color: '#7ab0ff' }}>
                            {song.plays?.toLocaleString() || 0}
                          </div>
                          <div style={{ fontSize: 9, color: '#3a6a9a' }}>plays</div>
                        </div>

                        {/* Duration */}
                        <div style={{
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
    </div>
  )
}