import { listSportsPosts } from '../../lib/sportsStore'
import { readFootballHub } from '../../lib/footballStore'
import SportsFootballClient from '../../components/SportsFootballClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Sierra Leone Football — Leone Stars & SLPL — Zero Entertainment',
  description:
    'Sierra Leone National Football Team Starting XI, all 20 Sierra Leone Premier League clubs, and latest Salone football news.',
}

export default async function SportsPage() {
  const [hub, posts] = await Promise.all([
    readFootballHub(),
    listSportsPosts('FOOTBALL'),
  ])

  return <SportsFootballClient hub={hub} posts={posts} />
}
