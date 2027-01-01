import { supabaseServer } from '../../lib/supabaseServer'
import NewsClient, { type NewsArticle } from '../../components/NewsClient'

export const dynamic = 'force-dynamic'

export default async function NewsPage({
  searchParams,
}: {
  searchParams?: Promise<{ category?: string }>
}) {
  const resolvedParams = searchParams ? await searchParams : {}
  const initialCategory = resolvedParams?.category || 'ALL'

  const { data: articlesData } = await supabaseServer
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

  const articles: NewsArticle[] = (articlesData as NewsArticle[] | null) || []

  return <NewsClient articles={articles} initialCategory={initialCategory} />
}
