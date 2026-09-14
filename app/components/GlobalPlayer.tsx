'use client'

import { useState, useEffect, useRef } from 'react'
import { useMusic } from '../context/MusicContext'

export default function GlobalPlayer() {
  const { currentSong, isPlaying, togglePlay, playNext, playPrev, audioRef } = useMusic()
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTimeUpdate = () => setProgress(audio.currentTime)
    const onLoadedMetadata = () => setDuration(audio.duration)
    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.volume = volume
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
    }
  }, [audioRef, volume])

  if (!currentSong) return null

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

  return (
    <div style={{
      position: 'fixed',
      bottom: 0, left: 0, right: 0,
      background: 'rgba(5,13,26,0.97)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(26,111,255,0.2)',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 24,
      zIndex: 900,
    }}>
      {/* Song Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 200 }}>
        {currentSong.cover_url ? (
          <img src={currentSong.cover_url} alt="cover" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
        ) : (
          <div style={{ width: 44, height: 44, borderRadius: 8, background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)', display: 'grid', placeItems: 'center', fontSize: 18 }}>🎵</div>
        )}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 2 }}>{currentSong.title}</div>
          <div style={{ fontSize: 11, color: '#7da8ff' }}>{currentSong.artist}</div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <button onClick={playPrev} style={{ background: 'none', border: 'none', color: '#9ab0cc', fontSize: 20, cursor: 'pointer' }}>⏮</button>
          <button
            onClick={togglePlay}
            style={{
              width: 40, height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              border: 'none',
              color: '#fff',
              fontSize: 18,
              cursor: 'pointer',
              display: 'grid', placeItems: 'center',
            }}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button onClick={playNext} style={{ background: 'none', border: 'none', color: '#9ab0cc', fontSize: 20, cursor: 'pointer' }}>⏭</button>
        </div>

        {/* Progress Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', maxWidth: 500 }}>
          <span style={{ fontSize: 11, color: '#7da8ff', minWidth: 32, textAlign: 'right' }}>{fmt(progress)}</span>
          <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, cursor: 'pointer', position: 'relative' }}
            onClick={e => {
              if (!audioRef.current) return
              const rect = e.currentTarget.getBoundingClientRect()
              const pct = (e.clientX - rect.left) / rect.width
              audioRef.current.currentTime = pct * duration
            }}
          >
            <div style={{ width: `${duration ? (progress / duration) * 100 : 0}%`, height: '100%', background: '#1a6fff', borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: 11, color: '#7da8ff', minWidth: 32 }}>{fmt(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
        <span style={{ fontSize: 16 }}>🔊</span>
        <input
          type="range" min={0} max={1} step={0.01} value={volume}
          onChange={e => {
            const v = parseFloat(e.target.value)
            setVolume(v)
            if (audioRef.current) audioRef.current.volume = v
          }}
          style={{ width: 80, accentColor: '#1a6fff' }}
        />
      </div>
    </div>
  )
}
