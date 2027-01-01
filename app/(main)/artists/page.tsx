import { supabaseServer } from '../../lib/supabaseServer'
import { readAllArtistSocials } from '../../lib/artistSocials'
import { sumArtistFollowers } from '../../lib/artistTypes'
import ArtistsClient from '../../components/ArtistsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Sierra Leone Artists — Zero Entertainment',
  description: 'Discover and support verified musicians and rising talent from Sierra Leone.',
}

export default async function ArtistsPage() {
  const [{ data: artists }, allSocials] = await Promise.all([
    supabaseServer
      .from('artists')
      .select('*')
      .eq('published', true)
      .order('followers', { ascending: false }),
    readAllArtistSocials(),
  ])

  const enriched = (artists || []).map((artist: any) => {
    const social = allSocials[artist.id]
    const social_links = social?.social_links || {}
    const social_followers = social?.social_followers || {}
    const summed = sumArtistFollowers(social_followers)
    return {
      ...artist,
      social_links,
      social_followers,
      followers: summed > 0 ? summed : Number(artist.followers) || 0,
    }
  })

  return <ArtistsClient artists={enriched as any} />
}
