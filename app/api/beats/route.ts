import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

// GET all beats (available only)
export async function GET(req: Request) {
  try {
    const { data, error } = await supabaseServer
      .from('beats')
      .select('*')
      .eq('is_available', true)
      .order('created_at', { ascending: false })
    if (!error && data) {
      return new Response(JSON.stringify({ data }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }
  } catch {}
  // fallback empty array
  return new Response(JSON.stringify({ data: [] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

// POST to create a new beat (admin)
export async function POST(req: Request) {
  const body = await req.json()
  const payload = {
    title: body.title || '',
    producer: body.producer || '',
    genre: body.genre || 'ALL',
    price_mp3: body.price_mp3 || 0,
    price_wav: body.price_wav || null,
    cover_url: body.cover_url || '',
    audio_url: body.audio_url || '',
    is_available: body.is_available !== undefined ? body.is_available : true,
    created_at: new Date().toISOString(),
  }
  try {
    const { data, error } = await supabaseServer.from('beats').insert([payload]).select()
    if (!error && data && data.length > 0) {
      return new Response(JSON.stringify({ success: true, beat: data[0] }), {
        status: 201,
        headers: { 'content-type': 'application/json' },
      })
    }
  } catch {}
  return new Response(JSON.stringify({ success: false, error: 'Failed to create beat' }), {
    status: 500,
    headers: { 'content-type': 'application/json' },
  })
}
