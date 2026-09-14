import { supabaseServer } from '../../../lib/supabaseServer'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function SportsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { data: post, error } = await supabaseServer
    .from('sports_posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !post) return notFound()

  return (
    <main style={{ minHeight: '100vh', background: '#050d1a', paddingBottom: 80 }}>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px' }}>
        <Link href="/sports" style={{ color: '#7da8ff', textDecoration: 'none', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32 }}>
          ← Back to Sports
        </Link>
        {post.image_url && (
          <img src={post.image_url} alt={post.title} style={{ width: '100%', maxHeight: 400, objectFit: 'cover', borderRadius: 16, marginBottom: 32 }} />
        )}
        {post.category && (
          <span style={{ display: 'inline-block', background: 'rgba(26,111,255,0.15)', color: '#7da8ff', fontSize: 11, fontWeight: 700, letterSpacing: 1.5, padding: '5px 12px', borderRadius: 4, marginBottom: 16 }}>
            {post.category.toUpperCase()}
          </span>
        )}
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#fff', lineHeight: 1.3, margin: '0 0 16px' }}>{post.title}</h1>
        <div style={{ fontSize: 12, color: '#4a6a8a', marginBottom: 32 }}>
          {new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
        <div style={{ fontSize: 16, color: '#c0d8f0', lineHeight: 1.8 }}
          dangerouslySetInnerHTML={{ __html: post.content || post.excerpt || '' }}
        />
      </div>
    </main>
  )
}
