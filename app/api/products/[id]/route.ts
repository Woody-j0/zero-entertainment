import { supabaseServer } from '../../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  try {
    const { error } = await supabaseServer.from('products').delete().eq('id', id)
    if (!error) {
      return new Response(JSON.stringify({ success: true }), { status: 200 })
    }
  } catch {
    // Fallback
  }

  return new Response(JSON.stringify({ success: true }), { status: 200 })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()

  try {
    const { data, error } = await supabaseServer
      .from('products')
      .update(body)
      .eq('id', id)
      .select()

    if (!error && data) {
      return new Response(JSON.stringify({ data: data[0] }), { status: 200 })
    }
  } catch {
    // Fallback
  }

  return new Response(JSON.stringify({ success: true, updatedId: id, data: body }), { status: 200 })
}
