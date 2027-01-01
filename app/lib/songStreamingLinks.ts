import fs from 'fs/promises'
import path from 'path'

export interface StreamingLinks {
  spotify?: string
  apple_music?: string
  audiomack?: string
  youtube_music?: string
  boomplay?: string
  soundcloud?: string
}

const LINKS_PATH = path.join(process.cwd(), 'data', 'song-links.json')
const RANKS_PATH = path.join(process.cwd(), 'data', 'song-ranks.json')
let memoryLinks: Record<string, StreamingLinks> = {}
let memoryRanks: Record<string, number> = {}

export function sanitizeStreamingLinks(input: any): StreamingLinks {
  if (!input || typeof input !== 'object') return {}
  const keys: (keyof StreamingLinks)[] = [
    'spotify',
    'apple_music',
    'audiomack',
    'youtube_music',
    'boomplay',
    'soundcloud',
  ]
  const out: StreamingLinks = {}
  for (const k of keys) {
    const val = typeof input[k] === 'string' ? input[k].trim() : ''
    if (val) out[k] = val
  }
  return out
}

export async function readAllSongLinks(): Promise<Record<string, StreamingLinks>> {
  try {
    const raw = await fs.readFile(LINKS_PATH, 'utf8')
    return { ...memoryLinks, ...JSON.parse(raw) }
  } catch {
    return memoryLinks
  }
}

export async function saveSongLinks(songKey: string, links: StreamingLinks): Promise<void> {
  if (!songKey) return
  memoryLinks[songKey] = links
  try {
    const current = await readAllSongLinks()
    current[songKey] = links
    await fs.mkdir(path.dirname(LINKS_PATH), { recursive: true })
    await fs.writeFile(LINKS_PATH, JSON.stringify(current, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function readAllSongRanks(): Promise<Record<string, number>> {
  try {
    const raw = await fs.readFile(RANKS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      memoryRanks = { ...parsed }
      return memoryRanks
    }
  } catch {
    // Fall back to memory
  }
  return memoryRanks
}

export async function saveSongRank(songKey: string, rank: number | null): Promise<Record<string, number>> {
  if (!songKey) return await readAllSongRanks()
  const current = { ...(await readAllSongRanks()) }

  if (rank === null || !Number.isFinite(rank) || rank < 1) {
    delete current[songKey]
  } else {
    const normalized = Math.floor(rank)
    // Ensure each rank (#1, #2, etc.) is assigned to at most one song
    for (const [existingId, existingRank] of Object.entries(current)) {
      if (existingId !== songKey && existingRank === normalized) {
        delete current[existingId]
      }
    }
    current[songKey] = normalized
  }

  memoryRanks = current
  try {
    await fs.mkdir(path.dirname(RANKS_PATH), { recursive: true })
    await fs.writeFile(RANKS_PATH, JSON.stringify(current, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return current
}
