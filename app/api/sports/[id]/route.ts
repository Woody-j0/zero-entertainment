import { requireStaffUser } from '../../../lib/authServer'
import { deleteSportsPost, updateSportsPost } from '../../../lib/sportsStore'

export const dynamic = 'force-dynamic'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()

  const updated = await updateSportsPost(id, body)
  return new Response(JSON.stringify({ data: updated ? [updated] : [] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params

  await deleteSportsPost(id)
  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}
