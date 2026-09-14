import { supabaseServer } from '../../lib/supabaseServer'
import Link from 'next/link'
import BeatCard from '../../components/BeatCard'

export const dynamic = 'force-dynamic'

const GENRES = ['ALL', 'AFROBEATS', 'HIP HOP', 'R&B', 'DANCEHALL', 'POP', 'GOSPEL', 'TRAP']

export default async function BeatsPage({ searchParams }: { searchParams: Promise<{ genre?: string }> }) {
  const resolvedParams = await searchParams
  const genre = resolvedParams?.genre || 'ALL'

  let query = supabaseServer.from('beats').select('*').eq('is_available', true).order('created_at', { ascending: false })
  if (genre !== 'ALL') query = query.eq('genre', genre)

  const { data: beats } = await query

  return (
    <main style={{ minHeight: '100vh', background: '#050d1a', paddingBottom: 80 }}>
      {/* Hero */}
      <section style={{ padding: '60px 40px 40px', background: 'linear-gradient(180deg, rgba(26,111,255,0.08) 0%, transparent 100%)', borderBottom: '1px solid rgba(26,111,255,0.1)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <span style={{ fontSize: 32 }}>🎹</span>
            <h1 style={{ fontSize: 36, fontWeight: 900, color: '#fff', margin: 0 }}>Beats Marketplace</h1>
          </div>
          <p style={{ color: '#7da8ff', fontSize: 15, margin: 0 }}>Browse and license premium beats from top Sierra Leone producers</p>
        </div>
      </section>

      {/* Genre Filter */}
      <section style={{ padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {GENRES.map(g => (
            <Link key={g} href={g === 'ALL' ? '/beats' : `/beats?genre=${encodeURIComponent(g)}`}
              style={{
                padding: '8px 18px', borderRadius: 20, fontSize: 12, fontWeight: 700, textDecoration: 'none', letterSpacing: 0.5,
                background: genre === g ? '#1a6fff' : 'rgba(255,255,255,0.05)',
                color: genre === g ? '#fff' : '#9ab0cc',
                border: `1px solid ${genre === g ? '#1a6fff' : 'rgba(255,255,255,0.08)'}`,
              }}
            >{g}</Link>
          ))}
        </div>
      </section>

      {/* Beats Grid */}
      <section style={{ padding: '40px', maxWidth: 1280, margin: '0 auto' }}>
        {!beats || beats.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#4a6a8a' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🎹</div>
            <p>No beats available in this genre yet. Check back soon!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {beats.map((beat: any) => (
              <BeatCard key={beat.id} beat={beat} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
