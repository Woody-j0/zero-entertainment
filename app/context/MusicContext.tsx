'use client'

import { createContext, useContext, useState, useRef, useCallback } from 'react'

interface Song {
  id: string
  title: string
  artist: string
  cover_url?: string
  audio_url: string
}

interface MusicContextType {
  currentSong: Song | null
  isPlaying: boolean
  queue: Song[]
  playSong: (song: Song, queue?: Song[]) => void
  togglePlay: () => void
  playNext: () => void
  playPrev: () => void
  audioRef: React.RefObject<HTMLAudioElement | null>
}

const MusicContext = createContext<MusicContextType | null>(null)

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [queue, setQueue] = useState<Song[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const playSong = useCallback((song: Song, newQueue?: Song[]) => {
    setCurrentSong(song)
    if (newQueue) setQueue(newQueue)
    setIsPlaying(true)
    if (audioRef.current) {
      audioRef.current.src = song.audio_url
      audioRef.current.play().catch(() => {})
    }
  }, [])

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play().catch(() => {})
    }
    setIsPlaying(!isPlaying)
  }, [isPlaying])

  const playNext = useCallback(() => {
    if (!currentSong || queue.length === 0) return
    const idx = queue.findIndex(s => s.id === currentSong.id)
    const next = queue[idx + 1]
    if (next) playSong(next, queue)
  }, [currentSong, queue, playSong])

  const playPrev = useCallback(() => {
    if (!currentSong || queue.length === 0) return
    const idx = queue.findIndex(s => s.id === currentSong.id)
    const prev = queue[idx - 1]
    if (prev) playSong(prev, queue)
  }, [currentSong, queue, playSong])

  return (
    <MusicContext.Provider value={{ currentSong, isPlaying, queue, playSong, togglePlay, playNext, playPrev, audioRef }}>
      {children}
      <audio ref={audioRef} onEnded={playNext} />
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const ctx = useContext(MusicContext)
  if (!ctx) throw new Error('useMusic must be used within MusicProvider')
  return ctx
}
