import fs from 'fs/promises'
import path from 'path'
import { supabaseServer } from './supabaseServer'

const DISMISSED_PATH = path.join(process.cwd(), 'data', 'artist-sync-dismissed.json')
let memoryDismissed: string[] = []

function normalizeKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function extractArtistNames(raw?: string | null): string[] {
  const input = String(raw || '').trim()
  if (!input) return []

  // Split featuring credits while keeping single names intact
  const parts = input
    .split(/\s+(?:ft\.?|feat\.?|featuring)\s+|\s*,\s*|\s*&\s*/i)
    .map(p => p.trim())
    .filter(p => p.length > 0)

  const seen = new Set<string>()
  const out: string[] = []
  for (const part of parts) {
    const key = normalizeKey(part)
    if (!seen.has(key)) {
      seen.add(key)
      out.push(part)
    }
  }
  return out
}

async function readDismissed(): Promise<Set<string>> {
  try {
    const raw = await fs.readFile(DISMISSED_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      memoryDismissed = parsed.map(String)
      return new Set(memoryDismissed)
    }
  } catch {
    // Fallback to memory
  }
  return new Set(memoryDismissed)
}

async function writeDismissed(set: Set<string>): Promise<void> {
  memoryDismissed = Array.from(set)
  try {
    await fs.mkdir(path.dirname(DISMISSED_PATH), { recursive: true })
    await fs.writeFile(DISMISSED_PATH, JSON.stringify(memoryDismissed, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function dismissSyncedArtist(name?: string | null): Promise<void> {
  const clean = String(name || '').trim()
  if (!clean) return
  const dismissed = await readDismissed()
  dismissed.add(normalizeKey(clean))
  await writeDismissed(dismissed)
}

export async function undismissSyncedArtist(name?: string | null): Promise<void> {
  const clean = String(name || '').trim()
  if (!clean) return
  const dismissed = await readDismissed()
  if (dismissed.delete(normalizeKey(clean))) {
    await writeDismissed(dismissed)
  }
}

export async function syncArtistsFromSong(song: {
  artist?: string | null
  genre?: string | null
  cover_url?: string | null
}): Promise<number> {
  const names = extractArtistNames(song.artist)
  if (names.length === 0) return 0

  const { data: existingArtists } = await supabaseServer.from('artists').select('id, name')
  const existingKeys = new Set(
    (existingArtists || []).map((a: any) => normalizeKey(String(a.name || '')))
  )

  let inserted = 0
  for (const name of names) {
    const key = normalizeKey(name)
    if (existingKeys.has(key)) continue
    await undismissSyncedArtist(name)
    const { error } = await supabaseServer.from('artists').insert([
      {
        name,
        genre: (song.genre || 'AFROBEATS').toUpperCase(),
        location: 'Sierra Leone',
        bio: null,
        followers: 0,
        songs: 1,
        verified: false,
        published: true,
        photo_url: song.cover_url || null,
      },
    ])
    if (!error) {
      existingKeys.add(key)
      inserted += 1
    }
  }
  return inserted
}

export async function syncAllMusicArtists(): Promise<number> {
  const [{ data: songs }, { data: artists }, dismissed] = await Promise.all([
    supabaseServer.from('songs').select('artist, genre, cover_url'),
    supabaseServer.from('artists').select('id, name'),
    readDismissed(),
  ])

  if (!songs || songs.length === 0) return 0

  const existingKeys = new Set(
    (artists || []).map((a: any) => normalizeKey(String(a.name || '')))
  )

  const toCreate = new Map<string, { name: string; genre: string; photo_url: string | null; count: number }>()

  for (const song of songs as any[]) {
    const names = extractArtistNames(song.artist)
    for (const name of names) {
      const key = normalizeKey(name)
      if (existingKeys.has(key) || dismissed.has(key)) continue
      const prev = toCreate.get(key)
      if (prev) {
        prev.count += 1
      } else {
        toCreate.set(key, {
          name,
          genre: (song.genre || 'AFROBEATS').toUpperCase(),
          photo_url: song.cover_url || null,
          count: 1,
        })
      }
    }
  }

  if (toCreate.size === 0) return 0

  const rows = Array.from(toCreate.values()).map(item => ({
    name: item.name,
    genre: item.genre,
    location: 'Sierra Leone',
    bio: null,
    followers: 0,
    songs: item.count,
    verified: false,
    published: true,
    photo_url: item.photo_url,
  }))

  const { error } = await supabaseServer.from('artists').insert(rows)
  return error ? 0 : rows.length
}
