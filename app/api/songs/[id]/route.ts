import { supabaseServer } from '../../../lib/supabaseServer'
import { requireStaffUser } from '../../../lib/authServer'
import {
  readAllSongLinks,
  readAllSongRanks,
  sanitizeStreamingLinks,
  saveSongLinks,
  saveSongRank,
} from '../../../lib/songStreamingLinks'
import { syncArtistsFromSong } from '../../../lib/syncMusicArtists'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data, error } = await supabaseServer
    .from('songs')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const localLinks = await readAllSongLinks()
  const localRanks = await readAllSongRanks()
  const dbLinks = sanitizeStreamingLinks(data?.streaming_links)
  const enriched = {
    ...data,
    streaming_links: Object.keys(dbLinks).length > 0 ? dbLinks : localLinks[id] || {},
    chart_rank: localRanks[id] ?? null,
  }

  return new Response(JSON.stringify({ data: enriched }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()
  const hasStreaming = body.streaming_links !== undefined
  const streamingLinks = hasStreaming ? sanitizeStreamingLinks(body.streaming_links) : undefined
  const hasChartRank = body.chart_rank !== undefined
  const parsedChartRank =
    body.chart_rank === null || body.chart_rank === '' ? null : Number(body.chart_rank)

  const updatePayload: Record<string, any> = {
    ...body,
    updated_at: new Date().toISOString(),
  }
  delete updatePayload.chart_rank

  let result = await supabaseServer.from('songs').update(updatePayload).eq('id', id).select()

  if (result.error && hasStreaming) {
    const withoutStreaming = { ...updatePayload }
    delete withoutStreaming.streaming_links
    result = await supabaseServer.from('songs').update(withoutStreaming).eq('id', id).select()
  }

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (streamingLinks) {
    await saveSongLinks(id, streamingLinks)
  }
  if (hasChartRank) {
    await saveSongRank(id, parsedChartRank)
  }

  // Keep Artists Admin Dashboard in sync if the song's artist name was edited
  const updatedSong = result.data?.[0]
  if (updatedSong?.artist || body.artist) {
    await syncArtistsFromSong({
      artist: updatedSong?.artist || body.artist,
      genre: updatedSong?.genre || body.genre,
      cover_url: updatedSong?.cover_url || body.cover_url,
    })
  }

  return new Response(JSON.stringify({ data: result.data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const { data, error } = await supabaseServer.from('songs').delete().eq('id', id)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}
