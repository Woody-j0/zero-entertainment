import { supabaseServer } from '../../../lib/supabaseServer'
import { requireStaffUser } from '../../../lib/authServer'
import {
  readAllArtistSocials,
  sanitizeArtistSocialFollowers,
  sanitizeArtistSocialLinks,
  saveArtistSocials,
} from '../../../lib/artistSocials'
import { sumArtistFollowers } from '../../../lib/artistTypes'
import { dismissSyncedArtist } from '../../../lib/syncMusicArtists'

export const dynamic = 'force-dynamic'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data, error } = await supabaseServer
    .from('artists')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const allSocials = await readAllArtistSocials()
  const social = allSocials[id]
  const social_links = social?.social_links || data?.social_links || {}
  const social_followers = social?.social_followers || data?.social_followers || {}
  const summed = sumArtistFollowers(social_followers)

  return new Response(
    JSON.stringify({
      data: {
        ...data,
        social_links,
        social_followers,
        followers: summed > 0 ? summed : Number(data?.followers) || 0,
      },
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }
  )
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params
  const body = await req.json()

  const hasSocialLinks = body.social_links !== undefined
  const hasSocialFollowers = body.social_followers !== undefined
  const socialLinks = hasSocialLinks ? sanitizeArtistSocialLinks(body.social_links) : undefined
  const socialFollowers = hasSocialFollowers
    ? sanitizeArtistSocialFollowers(body.social_followers)
    : undefined

  const updatePayload: Record<string, any> = {
    ...body,
    updated_at: new Date().toISOString(),
  }
  delete updatePayload.social_links
  delete updatePayload.social_followers

  if (socialFollowers) {
    const summed = sumArtistFollowers(socialFollowers)
    if (summed > 0) {
      updatePayload.followers = summed
    }
  }

  const { data, error } = await supabaseServer
    .from('artists')
    .update(updatePayload)
    .eq('id', id)
    .select()

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (hasSocialLinks || hasSocialFollowers) {
    const allSocials = await readAllArtistSocials()
    const existing = allSocials[id]
    await saveArtistSocials(
      id,
      socialLinks ?? existing?.social_links ?? {},
      socialFollowers ?? existing?.social_followers ?? {}
    )
  }

  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireStaffUser(req)
  const { id } = await params

  // Remember deleted artist name so auto-sync from /music won't re-add it unexpectedly
  const { data: existing } = await supabaseServer
    .from('artists')
    .select('name')
    .eq('id', id)
    .single()

  const { data, error } = await supabaseServer.from('artists').delete().eq('id', id)

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  if (existing?.name) {
    await dismissSyncedArtist(existing.name)
  }

  return new Response(JSON.stringify({ data }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}
