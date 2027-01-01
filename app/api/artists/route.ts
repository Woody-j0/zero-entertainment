import { supabaseServer } from '../../lib/supabaseServer'
import { requireStaffUser } from '../../lib/authServer'
import {
  readAllArtistSocials,
  sanitizeArtistSocialFollowers,
  sanitizeArtistSocialLinks,
  saveArtistSocials,
} from '../../lib/artistSocials'
import { sumArtistFollowers } from '../../lib/artistTypes'
import { syncAllMusicArtists, undismissSyncedArtist } from '../../lib/syncMusicArtists'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const published = url.searchParams.get('published')

  // Automatically sync any artists added from the Music page so they appear in Artists Admin
  try {
    await syncAllMusicArtists()
  } catch {
    // Non-fatal: continue returning existing artists
  }

  let query = supabaseServer.from('artists').select('*').order('created_at', { ascending: false })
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

  const allSocials = await readAllArtistSocials()
  const enriched = (data || []).map((artist: any) => {
    const social = allSocials[artist.id]
    const social_links = social?.social_links || artist.social_links || {}
    const social_followers = social?.social_followers || artist.social_followers || {}
    const summed = sumArtistFollowers(social_followers)
    return {
      ...artist,
      social_links,
      social_followers,
      followers: summed > 0 ? summed : Number(artist.followers) || 0,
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
  const socialLinks = sanitizeArtistSocialLinks(body.social_links)
  const socialFollowers = sanitizeArtistSocialFollowers(body.social_followers)
  const summed = sumArtistFollowers(socialFollowers)
  const totalFollowers = summed > 0 ? summed : Number(body.followers) || 0

  const payload = {
    name: body.name,
    genre: body.genre || 'AFROBEATS',
    location: body.location || 'Sierra Leone',
    bio: body.bio || null,
    followers: totalFollowers,
    songs: Number(body.songs) || 0,
    verified: Boolean(body.verified),
    published: Boolean(body.published),
    photo_url: body.photo_url || null,
  }

  const { data, error } = await supabaseServer.from('artists').insert([payload]).select()
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    })
  }

  const created = data?.[0]
  await undismissSyncedArtist(body.name)
  if (
    created?.id &&
    (Object.keys(socialLinks).length > 0 || Object.keys(socialFollowers).length > 0)
  ) {
    await saveArtistSocials(created.id, socialLinks, socialFollowers)
  }

  return new Response(JSON.stringify({ data }), {
    status: 201,
    headers: { 'content-type': 'application/json' },
  })
}
