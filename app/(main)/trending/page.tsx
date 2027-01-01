import { supabaseServer } from '../../lib/supabaseServer'
import { readAllRankingExtras } from '../../lib/rankingExtras'
import TrendingClient from '../../components/TrendingClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Trending Now — Zero Entertainment',
  description:
    'Discover the hottest trending stories, viral music releases, rising artists, and top rankings in Sierra Leone on Zero Entertainment.',
}

export default async function TrendingPage() {
  const [articlesRes, songsRes, artistsRes, rankingsRes] = await Promise.all([
    supabaseServer
      .from('articles')
      .select('*')
      .eq('published', true)
      .or('hot.eq.true,featured.eq.true')
      .order('created_at', { ascending: false })
      .limit(18),
    supabaseServer
      .from('songs')
      .select('*')
      .eq('published', true)
      .order('hot', { ascending: false })
      .order('plays', { ascending: false })
      .limit(12),
    supabaseServer
      .from('artists')
      .select('*')
      .eq('published', true)
      .order('followers', { ascending: false })
      .limit(8),
    supabaseServer
      .from('rankings')
      .select('id, artist_id, position, trend, editor_note, genre, streams, weeks, artists(name, photo_url, genre, verified)')
      .eq('published', true)
      .order('position', { ascending: true })
      .limit(10),
  ])

  let articles = articlesRes.data || []
  if (articles.length === 0) {
    const latest = await supabaseServer
      .from('articles')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(12)
    articles = latest.data || []
  }

  const extras = await readAllRankingExtras()
  const rankings = (rankingsRes.data || []).map((r: any) => ({
    ...r,
    song_title: r.song_title || extras[r.id]?.song_title || '',
    cover_url: r.cover_url || extras[r.id]?.cover_url || '',
  }))

  const rankedArtistIds = new Set(rankings.map((r: any) => r.artist_id).filter(Boolean))
  const risingArtists = (artistsRes.data || []).filter((a: any) => {
    const isAutoCreatedForRanking =
      rankedArtistIds.has(a.id) &&
      (a.followers || 0) === 0 &&
      (a.songs || 0) === 0 &&
      !a.bio &&
      !a.verified
    return !isAutoCreatedForRanking
  })

  return (
    <TrendingClient
      articles={articles}
      songs={songsRes.data || []}
      artists={risingArtists}
      rankings={rankings}
    />
  )
}
