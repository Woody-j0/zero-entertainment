import { supabaseServer } from './supabaseServer'

export async function resolveOrCreateArtistId(
  artistName?: string,
  fallbackId?: string,
  genre = 'AFROBEATS'
): Promise<string> {
  const cleanName = String(artistName || '').trim()
  if (!cleanName) return fallbackId || ''

  // Check if an artist with this name already exists (case-insensitive)
  const { data: existing } = await supabaseServer
    .from('artists')
    .select('id')
    .ilike('name', cleanName)
    .limit(1)

  if (existing && existing.length > 0) {
    return existing[0].id
  }

  // Create a new artist record so rankings.artist_id FK is satisfied
  const { data: created, error } = await supabaseServer
    .from('artists')
    .insert([
      {
        name: cleanName,
        genre: genre || 'AFROBEATS',
        location: 'Sierra Leone',
        published: false,
      },
    ])
    .select('id')

  if (!error && created && created.length > 0) {
    return created[0].id
  }

  return fallbackId || ''
}
