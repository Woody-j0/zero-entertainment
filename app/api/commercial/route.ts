import { supabaseServer } from '../../lib/supabaseServer'
import { requireStaffUser } from '../../lib/authServer'
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { data, error } = await supabaseServer.from('commercial_ads').select('*').order('created_at', { ascending: false })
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

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()

  const payload = {
    title: body.title,
    client: body.client,
    image_url: body.image_url,
    link_url: body.link_url,
    status: body.status || 'pending',
  }

  const { data, error } = await supabaseServer.from('commercial_ads').insert([payload])
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  return new Response(JSON.stringify({ data }), {
    status: 201,
    headers: { 'content-type': 'application/json' },
  })
}
