import { supabaseServer } from '../../lib/supabaseServer'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const CATEGORIES = ['ALL', 'FOOTBALL', 'BASKETBALL', 'TENNIS', 'ATHLETICS', 'FIGHTING', 'BOXING']

export default async function SportsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const resolvedParams = await searchParams
  const category = resolvedParams?.category || 'ALL'

  let query = supabaseServer
    .from('sports_posts')
    .select('*')
    .order('created_at', { ascending: false })

  if (category !== 'ALL') {
    query = query.eq('category', category)
  }

  const { data: posts } = await query

  return (
    <main style={{ minHeight: '100vh', background: '#050d1a', paddingBottom: 80 }}>
      {/* Hero */}
      <section style={{
        padding: '60px 40px 40px',
        background: 'linear-gradient(180deg, rgba(26,111,255,0.08) 0%, transparent 100%)',
        borderBottom: '1px solid rgba(26,111,255,0.1)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <span style={{ fontSize: 32 }}>⚽</span>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#fff', margin: 0 }}>Sports</h1>
          </div>
          <p style={{ color: '#7da8ff', fontSize: 15, margin: 0 }}>Latest sports news from Sierra Leone and across Africa</p>
        </div>
      </section>

      {/* Category Filter */}
      <section style={{ padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              href={cat === 'ALL' ? '/sports' : `/sports?category=${cat}`}
              style={{
                padding: '8px 18px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 700,
                textDecoration: 'none',
                letterSpacing: 0.5,
                background: category === cat ? '#1a6fff' : 'rgba(255,255,255,0.05)',
                color: category === cat ? '#fff' : '#9ab0cc',
                border: `1px solid ${category === cat ? '#1a6fff' : 'rgba(255,255,255,0.08)'}`,
                transition: 'all 0.2s',
              }}
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Posts Grid */}
      <section style={{ padding: '40px', maxWidth: 1280, margin: '0 auto' }}>
        {!posts || posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4a6a8a' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏟️</div>
            <p style={{ fontSize: 16 }}>No sports articles found. Check back soon!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
            {posts.map((post: any) => (
              <Link key={post.id} href={`/sports/${post.id}`} style={{ textDecoration: 'none' }}>
                <article style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16,
                  overflow: 'hidden',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)'
                    ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(26,111,255,0.3)'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                    ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)'
                  }}
                >
                  {post.image_url && (
                    <div style={{ height: 200, overflow: 'hidden' }}>
                      <img src={post.image_url} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <div style={{ padding: 20 }}>
                    {post.category && (
                      <span style={{
                        display: 'inline-block',
                        background: 'rgba(26,111,255,0.15)',
                        color: '#7da8ff',
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: 1.5,
                        padding: '4px 10px',
                        borderRadius: 4,
                        marginBottom: 10,
                      }}>
                        {post.category.toUpperCase()}
                      </span>
                    )}
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', lineHeight: 1.4, margin: '0 0 10px' }}>
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p style={{ fontSize: 13, color: '#7da8ff', lineHeight: 1.6, margin: '0 0 14px' }}>
                        {post.excerpt.slice(0, 120)}...
                      </p>
                    )}
                    <div style={{ fontSize: 11, color: '#4a6a8a' }}>
                      {new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
