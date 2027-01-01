import { supabaseServer } from '../../lib/supabaseServer'
import { readAllRankingExtras } from '../../lib/rankingExtras'
import RankingsClient from '../../components/RankingsClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Top Power Rankings — Zero Entertainment',
  description:
    'Official Sierra Leone music and artist power rankings, streams, and weekly chart movement.',
}

export default async function RankingsPage() {
  const { data: rankings } = await supabaseServer
    .from('rankings')
    .select(`
      id,
      position,
      trend,
      editor_note,
      genre,
      streams,
      weeks,
      artists (
        name,
        photo_url,
        genre,
        verified,
        location
      )
    `)
    .eq('published', true)
    .order('position', { ascending: true })

  const extras = await readAllRankingExtras()
  const enriched = (rankings || []).map((r: any) => ({
    ...r,
    song_title: r.song_title || extras[r.id]?.song_title || '',
    cover_url: r.cover_url || extras[r.id]?.cover_url || '',
  }))

  return <RankingsClient rankings={enriched} />
}
