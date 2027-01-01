import { requireStaffUser } from '../../lib/authServer'
import { createSportsPost, listSportsPosts } from '../../lib/sportsStore'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const category = url.searchParams.get('category') || undefined
  const data = await listSportsPosts(category)

  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()
  const created = await createSportsPost(body)

  return new Response(JSON.stringify({ data: [created] }), {
    status: 201,
    headers: { 'content-type': 'application/json' },
  })
}
