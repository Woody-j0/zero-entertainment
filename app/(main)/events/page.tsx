import Link from 'next/link'
import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Events & Shows — Zero Entertainment',
  description:
    'Discover upcoming concerts, premieres, festivals, and cultural gatherings across Sierra Leone.',
}

export default async function EventsPage() {
  const { data: events } = await supabaseServer
    .from('articles')
    .select('*')
    .eq('category', 'EVENTS')
    .eq('published', true)
    .order('created_at', { ascending: false })

  const list = events || []
  const featured = list.find((e: any) => e.hot) || list[0] || null

  return (
    <main style={{ minHeight: '100vh', background: '#050d1a', color: '#fff', paddingBottom: 80 }}>
      {/* Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #070f1e, #0a2a5e)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '64px 32px 48px',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#58a6ff', letterSpacing: 3, fontWeight: 800, marginBottom: 12 }}>
            🎟️ SIERRA LEONE EVENTS &amp; SHOWS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(34px, 5vw, 54px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.08 }}>
                Live Shows, Premieres &amp; Festivals
              </h1>
              <p style={{ maxWidth: 620, color: '#8ea8c8', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
                Discover upcoming concerts, album launches, premieres, and cultural gatherings across Sierra Leone.
              </p>
            </div>
            <Link
              href="/services"
              style={{
                padding: '11px 20px',
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              Book Event Coverage →
            </Link>
          </div>

          {featured && (
            <Link
              href={`/news/${featured.id}`}
              style={{
                marginTop: 32,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
                padding: 24,
                borderRadius: 22,
                background: 'rgba(5,13,26,0.85)',
                border: '1px solid rgba(26,111,255,0.34)',
                textDecoration: 'none',
                color: '#fff',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  height: 230,
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: 'linear-gradient(135deg, #0b2452, #1a6fff33)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {featured.cover_url ? (
                  <img
                    src={featured.cover_url}
                    alt={featured.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <span style={{ fontSize: 56 }}>🎟️</span>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: '#1a6fff',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    FEATURED EVENT
                  </span>
                  {featured.hot && (
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: 'rgba(244,63,94,0.2)',
                        color: '#fda4af',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      🔥 HOT
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 10px', lineHeight: 1.25 }}>
                  {featured.title}
                </h2>
                <p style={{ fontSize: 14, color: '#8ea8c8', lineHeight: 1.65, margin: '0 0 14px' }}>
                  {featured.excerpt || featured.content?.slice(0, 160)}
                </p>
                <div style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700 }}>
                  {featured.author || 'Zero Entertainment'} • View Event Details →
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Events Grid */}
      <section style={{ maxWidth: 1200, margin: '0 auto', padding: '44px 32px 0' }}>
        {list.length === 0 ? (
          <div
            style={{
              border: '1px solid rgba(26,111,255,0.2)',
              borderRadius: 20,
              padding: 48,
              background: '#0a1628',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 44, marginBottom: 12 }}>🎟️</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>No events posted yet</h2>
            <p style={{ marginBottom: 24, color: '#8ea8c8', fontSize: 14 }}>
              Events published from the Admin Dashboard will appear here automatically.
            </p>
            <Link
              href="/coverage"
              style={{
                display: 'inline-block',
                padding: '11px 22px',
                borderRadius: 10,
                background: '#1a6fff',
                color: '#fff',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: 13.5,
              }}
            >
              View Event Coverage →
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: 22,
            }}
          >
            {list.map((event: any) => (
              <Link
                key={event.id}
                href={`/news/${event.id}`}
                style={{
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.2)',
                  borderRadius: 18,
                  overflow: 'hidden',
                  textDecoration: 'none',
                  color: '#fff',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    height: 185,
                    background: 'linear-gradient(135deg, #0b2452, #071226)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  {event.cover_url ? (
                    <img
                      src={event.cover_url}
                      alt={event.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <span style={{ fontSize: 42 }}>🎟️</span>
                  )}
                  {event.hot && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        padding: '4px 10px',
                        borderRadius: 999,
                        background: 'rgba(244,63,94,0.9)',
                        color: '#fff',
                        fontSize: 10.5,
                        fontWeight: 800,
                      }}
                    >
                      🔥 HOT
                    </span>
                  )}
                </div>

                <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, color: '#58a6ff', fontWeight: 700 }}>
                    {event.author || 'Zero Entertainment'} •{' '}
                    {event.created_at
                      ? new Date(event.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Upcoming'}
                  </div>
                  <h3 style={{ fontSize: 17.5, fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                    {event.title}
                  </h3>
                  <p style={{ fontSize: 13, color: '#8ea8c8', margin: 0, lineHeight: 1.6, flex: 1 }}>
                    {event.excerpt || event.content?.slice(0, 120)}
                  </p>
                  <div style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700, marginTop: 6 }}>
                    Read More →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
