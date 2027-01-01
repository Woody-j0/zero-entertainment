import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseServer } from '../../../lib/supabaseServer'
import { readAllArtistSocials } from '../../../lib/artistSocials'
import { ARTIST_SOCIAL_PLATFORMS, sumArtistFollowers } from '../../../lib/artistTypes'

export const dynamic = 'force-dynamic'

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data: artist, error } = await supabaseServer
    .from('artists')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !artist || !artist.published) {
    notFound()
  }

  const [songsRes, rankingRes, allSocials] = await Promise.all([
    supabaseServer
      .from('songs')
      .select('*')
      .eq('published', true)
      .ilike('artist', `%${artist.name}%`)
      .order('created_at', { ascending: false })
      .limit(12),
    supabaseServer
      .from('rankings')
      .select('position, trend, streams, weeks')
      .eq('artist_id', artist.id)
      .eq('published', true)
      .limit(1),
    readAllArtistSocials(),
  ])

  const songs = songsRes.data || []
  const ranking = rankingRes.data?.[0] || null
  const socialData = allSocials[artist.id]
  const socialLinks = socialData?.social_links || {}
  const socialFollowers = socialData?.social_followers || {}
  const summedFollowers = sumArtistFollowers(socialFollowers)
  const displayFollowers = summedFollowers > 0 ? summedFollowers : Number(artist.followers) || 0
  const connectedPlatforms = ARTIST_SOCIAL_PLATFORMS.filter(
    p => Boolean(socialLinks[p.key]) || (Number(socialFollowers[p.key]) || 0) > 0
  )

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 80 }}>
      {/* Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #070f1e, #0a2a5e)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '56px 32px',
        }}
      >
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <Link
            href="/artists"
            style={{
              display: 'inline-block',
              marginBottom: 24,
              padding: '8px 14px',
              borderRadius: 999,
              background: 'rgba(26,111,255,0.12)',
              border: '1px solid rgba(26,111,255,0.28)',
              color: '#8ec0ff',
              fontSize: 12.5,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            ← Back to Artists
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center' }}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 26,
                overflow: 'hidden',
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                border: '3px solid rgba(90,155,255,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 52,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              {artist.photo_url ? (
                <img
                  src={artist.photo_url}
                  alt={artist.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                artist.name.charAt(0).toUpperCase()
              )}
            </div>

            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'rgba(26,111,255,0.2)',
                    color: '#8ec0ff',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {(artist.genre || 'AFROBEATS').toUpperCase()}
                </span>
                {artist.verified && (
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(16,185,129,0.18)',
                      color: '#6ee7b7',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    ✓ VERIFIED ARTIST
                  </span>
                )}
                {ranking && (
                  <Link
                    href="/rankings"
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(250,204,21,0.2)',
                      color: '#fde047',
                      fontSize: 11,
                      fontWeight: 800,
                      textDecoration: 'none',
                    }}
                  >
                    🏆 #{ranking.position} ON CHARTS
                  </Link>
                )}
              </div>

              <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 900, margin: '0 0 8px' }}>
                {artist.name}
              </h1>
              <div style={{ fontSize: 14, color: '#8ea8c8', marginBottom: 16 }}>
                📍 {artist.location || 'Sierra Leone'}
              </div>

              <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#34d399' }}>
                    {displayFollowers.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700 }}>
                    {connectedPlatforms.length > 0 ? 'COMBINED FOLLOWERS' : 'FOLLOWERS'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#58a6ff' }}>
                    {Math.max(Number(artist.songs) || 0, songs.length)}
                  </div>
                  <div style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700 }}>RELEASES</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bio + Discography */}
      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '44px 32px 0', display: 'grid', gap: 32 }}>
        <div
          style={{
            background: '#0a1628',
            border: '1px solid rgba(26,111,255,0.2)',
            borderRadius: 20,
            padding: 28,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 10px' }}>Biography</h2>
          <p style={{ fontSize: 15, color: '#9bb4d4', lineHeight: 1.75, margin: 0 }}>
            {artist.bio || `${artist.name} is a Sierra Leonean artist featured on Zero Entertainment.`}
          </p>
        </div>

        {connectedPlatforms.length > 0 && (
          <div
            style={{
              background: '#0a1628',
              border: '1px solid rgba(16,185,129,0.28)',
              borderRadius: 20,
              padding: 28,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Social Media Reach</h2>
                <div style={{ fontSize: 12.5, color: '#8ea8c8', marginTop: 2 }}>
                  Combined audience across {connectedPlatforms.length} connected platform{connectedPlatforms.length === 1 ? '' : 's'}
                </div>
              </div>
              <div
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: 'rgba(16,185,129,0.14)',
                  border: '1px solid rgba(16,185,129,0.35)',
                  color: '#34d399',
                  fontSize: 14,
                  fontWeight: 900,
                }}
              >
                {displayFollowers.toLocaleString()} Total Followers
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: 12,
              }}
            >
              {connectedPlatforms.map(p => {
                const count = Number(socialFollowers[p.key]) || 0
                const href = socialLinks[p.key]
                const cardBody = (
                  <div
                    style={{
                      padding: 16,
                      borderRadius: 14,
                      background: '#050d1a',
                      border: `1px solid ${p.color}55`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#e2e8f0' }}>
                        {p.icon} {p.label}
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#fff', marginTop: 4 }}>
                        {count > 0 ? count.toLocaleString() : 'Visit'}
                      </div>
                      <div style={{ fontSize: 10.5, color: '#6a8aaa', fontWeight: 700 }}>
                        {count > 0 ? 'FOLLOWERS' : 'CONNECTED'}
                      </div>
                    </div>
                    {href && <span style={{ fontSize: 12, color: '#60a5fa', fontWeight: 700 }}>↗</span>}
                  </div>
                )
                return href ? (
                  <a
                    key={p.key}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'none' }}
                  >
                    {cardBody}
                  </a>
                ) : (
                  <div key={p.key}>{cardBody}</div>
                )
              })}
            </div>
          </div>
        )}

        <div
          style={{
            background: '#0a1628',
            border: '1px solid rgba(26,111,255,0.2)',
            borderRadius: 20,
            padding: 28,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>Tracks on Zero Entertainment</h2>
            <Link href="/music" style={{ fontSize: 13, color: '#58a6ff', textDecoration: 'none', fontWeight: 700 }}>
              Open Music Hub →
            </Link>
          </div>
          {songs.length === 0 ? (
            <p style={{ fontSize: 13.5, color: '#8ea8c8', margin: 0 }}>
              No published tracks linked to {artist.name} yet.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {songs.map((s: any) => (
                <Link
                  key={s.id}
                  href="/music"
                  style={{
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: '#050d1a',
                    border: '1px solid rgba(26,111,255,0.16)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: '#fff',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{s.title}</div>
                    <div style={{ fontSize: 12, color: '#8ea8c8' }}>
                      {s.genre} • {s.duration || '3:00'}
                    </div>
                  </div>
                  <span style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700 }}>Stream →</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            background: 'linear-gradient(135deg, #0a2a5e, #0d1f42)',
            border: '1px solid rgba(26,111,255,0.32)',
            borderRadius: 20,
            padding: 28,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px' }}>
              Work With Zero Entertainment
            </h3>
            <p style={{ fontSize: 13.5, color: '#8ea8c8', margin: 0 }}>
              Book studio sessions, music promotion, or event coverage with our team.
            </p>
          </div>
          <Link
            href="/services"
            style={{
              padding: '11px 22px',
              borderRadius: 10,
              background: '#1a6fff',
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Book Services →
          </Link>
        </div>
      </section>
    </div>
  )
}
