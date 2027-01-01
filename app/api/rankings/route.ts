import { supabaseServer } from '../../lib/supabaseServer'
import { requireStaffUser } from '../../lib/authServer'
import { resolveOrCreateArtistId } from '../../lib/rankingsHelper'
import { readAllRankingExtras, saveRankingExtra } from '../../lib/rankingExtras'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const published = url.searchParams.get('published')

  let query = supabaseServer
    .from('rankings')
    .select('*, artists(name, photo_url, genre)')
    .order('position', { ascending: true })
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

  const extras = await readAllRankingExtras()
  const enriched = (data || []).map((r: any) => ({
    ...r,
    song_title: r.song_title || extras[r.id]?.song_title || '',
    cover_url: r.cover_url || extras[r.id]?.cover_url || '',
  }))

  return new Response(JSON.stringify({ data: enriched }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()

  const artistId = await resolveOrCreateArtistId(
    body.artist_name,
    body.artist_id,
    body.genre || 'AFROBEATS'
  )

  if (!artistId) {
    return new Response(JSON.stringify({ error: 'Artist name or artist ID is required.' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    })
  }

  const basePayload = {
    artist_id: artistId,
    position: Number(body.position) || 1,
    genre: body.genre || 'AFROBEATS',
    streams: Number(body.streams) || 0,
    weeks: Number(body.weeks) || 1,
    trend: body.trend || 'stable',
    editor_note: body.editor_note || '',
    published: Boolean(body.published),
  }

  const songTitle = String(body.song_title || '').trim()
  const coverUrl = String(body.cover_url || '').trim()

  let result = await supabaseServer
    .from('rankings')
    .insert([{ ...basePayload, song_title: songTitle || null, cover_url: coverUrl || null }])
    .select()

  if (result.error) {
    result = await supabaseServer.from('rankings').insert([basePayload]).select()
  }

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const created = result.data?.[0]
  if (created?.id && (songTitle || coverUrl)) {
    await saveRankingExtra(created.id, { song_title: songTitle, cover_url: coverUrl })
  }

  return new Response(JSON.stringify({ data: result.data }), {
    status: 201,
    headers: { 'content-type': 'application/json' },
  })
}
