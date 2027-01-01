import { supabaseServer } from '../../lib/supabaseServer'
import { requireStaffUser } from '../../lib/authServer'
import {
  readAllSongLinks,
  readAllSongRanks,
  sanitizeStreamingLinks,
  saveSongLinks,
  saveSongRank,
} from '../../lib/songStreamingLinks'
import { syncArtistsFromSong } from '../../lib/syncMusicArtists'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const published = url.searchParams.get('published')

  let query = supabaseServer.from('songs').select('*').order('created_at', { ascending: false })
  if (published === 'true') {
    query = query.eq('published', true)
  }

  const { data, error } = await query
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const localLinks = await readAllSongLinks()
  const localRanks = await readAllSongRanks()
  const enriched = (data || []).map((song: any) => {
    const dbLinks = sanitizeStreamingLinks(song.streaming_links)
    const fallbackLinks = localLinks[song.id] || {}
    return {
      ...song,
      streaming_links: Object.keys(dbLinks).length > 0 ? dbLinks : fallbackLinks,
      chart_rank: localRanks[song.id] ?? null,
    }
  })

  return new Response(JSON.stringify({ data: enriched }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()
  const streamingLinks = sanitizeStreamingLinks(body.streaming_links)

  const basePayload = {
    title: body.title,
    artist: body.artist,
    genre: body.genre || 'AFROBEATS',
    duration: body.duration || '3:00',
    plays: Number(body.plays) || 0,
    new_release: Boolean(body.new_release),
    hot: Boolean(body.hot),
    published: Boolean(body.published),
    audio_url: body.audio_url || null,
    cover_url: body.cover_url || null,
  }

  // Try inserting with streaming_links column first; fall back if column not in DB yet
  let result = await supabaseServer
    .from('songs')
    .insert([{ ...basePayload, streaming_links: streamingLinks }])
    .select()

  if (result.error) {
    result = await supabaseServer.from('songs').insert([basePayload]).select()
  }

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const created = result.data?.[0]
  if (created?.id && Object.keys(streamingLinks).length > 0) {
    await saveSongLinks(created.id, streamingLinks)
  }
  if (created?.id && body.chart_rank !== undefined) {
    const parsedRank =
      body.chart_rank === null || body.chart_rank === '' ? null : Number(body.chart_rank)
    await saveSongRank(created.id, parsedRank)
  }

  // Automatically ensure the artist(s) appear on the Artists Admin Dashboard
  await syncArtistsFromSong({
    artist: basePayload.artist,
    genre: basePayload.genre,
    cover_url: basePayload.cover_url,
  })

  return new Response(JSON.stringify({ data: result.data }), {
    status: 201,
    headers: { 'content-type': 'application/json' },
  })
}
