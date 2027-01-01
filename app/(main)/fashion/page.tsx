import { supabaseServer } from '../../lib/supabaseServer'
import { readFashionHub } from '../../lib/fashionStore'
import FashionClient from '../../components/FashionClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Salone Fashion, Designers & Style Ratings — Zero Entertainment',
  description:
    'Discover Sierra Leonean fashion designers, celebrity stage & video shoot style ratings, Miss & Mr. Sierra Leone representatives, and the Top 10 Salone Fashionistas.',
}

export default async function FashionPage() {
  const [postsRes, fashionHub] = await Promise.all([
    supabaseServer
      .from('articles')
      .select('*')
      .eq('category', 'FASHION')
      .eq('published', true)
      .order('created_at', { ascending: false }),
    readFashionHub(),
  ])

  return (
    <FashionClient
      posts={(postsRes.data as any) || []}
      hub={fashionHub}
    />
  )
}
