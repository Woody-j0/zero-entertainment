import { supabaseServer } from '../../../lib/supabaseServer'
import { requireStaffUser } from '../../../lib/authServer'
import { resolveOrCreateArtistId } from '../../../lib/rankingsHelper'
import { readAllRankingExtras, saveRankingExtra } from '../../../lib/rankingExtras'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data, error } = await supabaseServer
    .from('rankings')
    .select('*, artists(name, photo_url, genre)')
    .eq('id', id)
    .single()

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const extras = await readAllRankingExtras()
  const enriched = {
    ...data,
    song_title: (data as any)?.song_title || extras[id]?.song_title || '',
    cover_url: (data as any)?.cover_url || extras[id]?.cover_url || '',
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

  const updatePayload: Record<string, any> = {
    ...body,
    updated_at: new Date().toISOString(),
  }

  if (body.artist_name) {
    const resolvedId = await resolveOrCreateArtistId(
      body.artist_name,
      body.artist_id,
      body.genre || 'AFROBEATS'
    )
    if (resolvedId) {
      updatePayload.artist_id = resolvedId
    }
    delete updatePayload.artist_name
  }

  const hasExtras = body.song_title !== undefined || body.cover_url !== undefined
  const songTitle = String(body.song_title || '').trim()
  const coverUrl = String(body.cover_url || '').trim()

  let result = await supabaseServer.from('rankings').update(updatePayload).eq('id', id).select()

  if (result.error && hasExtras) {
    const stripped = { ...updatePayload }
    delete stripped.song_title
    delete stripped.cover_url
    result = await supabaseServer.from('rankings').update(stripped).eq('id', id).select()
  }

  if (result.error) {
    return new Response(JSON.stringify({ error: result.error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (hasExtras) {
    await saveRankingExtra(id, { song_title: songTitle, cover_url: coverUrl })
  }

  return new Response(JSON.stringify({ data: result.data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const { data, error } = await supabaseServer.from('rankings').delete().eq('id', id)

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
