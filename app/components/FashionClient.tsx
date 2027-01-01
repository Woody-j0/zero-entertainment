'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { FashionHubData } from '../lib/fashionTypes'

export interface FashionPost {
  id: string
  title: string
  excerpt?: string | null
  content?: string | null
  author?: string | null
  read_time?: string | null
  cover_url?: string | null
  hot?: boolean | null
  featured?: boolean | null
  created_at?: string | null
}

const CATEGORIES = ['ALL', 'TRENDS', 'STYLE', 'DESIGNERS', 'CULTURE'] as const
type FashionCategory = (typeof CATEGORIES)[number]

const OCCASIONS = [
  'ALL',
  'Stage Performance',
  'Video Shoot',
  'Red Carpet',
  'Award Show',
  'Street Style',
] as const

function getFashionCategory(post: FashionPost): Exclude<FashionCategory, 'ALL'> {
  const raw = (post.read_time || '').toUpperCase().trim()
  if (raw === 'STYLE' || raw === 'DESIGNERS' || raw === 'CULTURE' || raw === 'TRENDS') {
    return raw
  }
  return 'TRENDS'
}

export default function FashionClient({
  posts,
  hub,
}: {
  posts: FashionPost[]
  hub: FashionHubData
}) {
  const [activeCategory, setActiveCategory] = useState<FashionCategory>('ALL')
  const [occasionFilter, setOccasionFilter] = useState<string>('ALL')
  const [search, setSearch] = useState('')

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return posts.filter(p => {
      const cat = getFashionCategory(p)
      const matchesCat = activeCategory === 'ALL' || cat === activeCategory
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.author || '').toLowerCase().includes(q)
      return matchesCat && matchesQ
    })
  }, [posts, activeCategory, search])

  const filteredRatings = useMemo(() => {
    if (occasionFilter === 'ALL') return hub.styleRatings
    return hub.styleRatings.filter(r => r.occasion === occasionFilter)
  }, [hub.styleRatings, occasionFilter])

  const sortedTop10 = useMemo(() => {
    return [...hub.top10].sort((a, b) => a.rank - b.rank).slice(0, 10)
  }, [hub.top10])

  const featuredPost =
    filteredPosts.find(p => p.featured || p.hot) || filteredPosts[0] || null
  const gridPosts = featuredPost
    ? filteredPosts.filter(p => p.id !== featuredPost.id)
    : filteredPosts

  return (
    <main style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 90 }}>
      <style>{`
        .fashion-card {
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .fashion-card:hover {
          transform: translateY(-5px);
          border-color: rgba(26,111,255,0.48) !important;
          box-shadow: 0 20px 50px rgba(26,111,255,0.18);
        }
      `}</style>

      {/* International Editorial Hero */}
      <section
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(26,111,255,0.24), transparent 55%), linear-gradient(135deg, #060e1d, #0a224d)',
          padding: '64px 32px 44px',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 14px',
              borderRadius: 999,
              background: 'rgba(26,111,255,0.16)',
              border: '1px solid rgba(26,111,255,0.38)',
              color: '#8ec0ff',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2,
              marginBottom: 14,
            }}
          >
            🇸🇱 SIERRA LEONE FASHION &amp; STYLE AUTHORITY
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
            }}
          >
            <div>
              <h1 style={{ fontSize: 'clamp(36px, 5vw, 58px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.06 }}>
                Salone Fashion &amp; Couture
              </h1>
              <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 640, margin: 0, lineHeight: 1.7 }}>
                Showcasing Sierra Leonean fashion designers to the world, rating celebrity stage &amp; video looks, celebrating our international pageant ambassadors, and ranking the Top 10 Fashionistas.
              </p>
            </div>

            <Link
              href="/services"
              style={{
                padding: '12px 22px',
                borderRadius: 10,
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                color: '#fff',
                textDecoration: 'none',
                fontSize: 13.5,
                fontWeight: 700,
                boxShadow: '0 8px 24px rgba(26,111,255,0.35)',
              }}
            >
              Promote Your Brand / Show →
            </Link>
          </div>

          {/* Quick Section Jump Bar */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 28 }}>
            {[
              { label: '✂️ Designers', href: '#designers' },
              { label: '⭐ Style Ratings', href: '#style-ratings' },
              { label: '👑 SL Representatives', href: '#representatives' },
              { label: '🏆 Top 10 Fashionistas', href: '#top-10' },
              { label: '📰 Editorial Stories', href: '#stories' },
            ].map(nav => (
              <a
                key={nav.href}
                href={nav.href}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: 'rgba(5,13,26,0.75)',
                  border: '1px solid rgba(26,111,255,0.28)',
                  color: '#dbeafe',
                  fontSize: 12.5,
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                {nav.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 1. Sierra Leonean Designers Showcase */}
      <section id="designers" style={{ maxWidth: 1240, margin: '0 auto', padding: '56px 32px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
              GLOBAL SHOWCASE • MADE IN SIERRA LEONE
            </div>
            <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
              Sierra Leonean Fashion Designers
            </h2>
          </div>
          <span style={{ fontSize: 13, color: '#8ea8c8' }}>
            {hub.designers.length} Featured Fashion Houses
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 22 }}>
          {hub.designers.map(des => (
            <div
              key={des.id}
              className="fashion-card"
              style={{
                background: 'linear-gradient(145deg, rgba(26,111,255,0.08), #081224)',
                border: des.featured
                  ? '1px solid rgba(250,204,21,0.42)'
                  : '1px solid rgba(26,111,255,0.22)',
                borderRadius: 20,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  height: 200,
                  background: 'linear-gradient(135deg, #0b2452, #061022)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {des.image_url ? (
                  <img
                    src={des.image_url}
                    alt={des.brand}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <span style={{ fontSize: 52 }}>✂️</span>
                )}
                {des.featured && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: '#facc15',
                      color: '#050d1a',
                      fontSize: 10.5,
                      fontWeight: 900,
                    }}
                  >
                    ★ SPOTLIGHT DESIGNER
                  </span>
                )}
              </div>

              <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 11, color: '#58a6ff', fontWeight: 800, letterSpacing: 0.8 }}>
                  {des.specialty.toUpperCase()}
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{des.brand}</h3>
                <div style={{ fontSize: 12.5, color: '#9ec0ff', fontWeight: 600 }}>
                  Lead Designer: {des.name} • 📍 {des.location}
                </div>
                <p style={{ fontSize: 13.5, color: '#8ea8c8', lineHeight: 1.6, margin: '4px 0 12px', flex: 1 }}>
                  {des.bio}
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  {des.instagram_url && (
                    <a
                      href={des.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: 'rgba(26,111,255,0.16)',
                        border: '1px solid rgba(26,111,255,0.35)',
                        color: '#fff',
                        fontSize: 12.5,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      View Portfolio ↗
                    </a>
                  )}
                  <Link
                    href="/services"
                    style={{
                      padding: '9px 14px',
                      borderRadius: 10,
                      background: '#1a6fff',
                      color: '#fff',
                      fontSize: 12.5,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    Connect
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Celebrity & Artist Style Ratings */}
      <section id="style-ratings" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
              STAGE • VIDEO SHOOTS • RED CARPET
            </div>
            <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
              Celebrity &amp; Artist Style Ratings
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {OCCASIONS.map(occ => (
              <button
                key={occ}
                type="button"
                onClick={() => setOccasionFilter(occ)}
                style={{
                  padding: '7px 13px',
                  borderRadius: 999,
                  border: '1px solid rgba(26,111,255,0.3)',
                  background: occasionFilter === occ ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                  color: '#fff',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 22 }}>
          {filteredRatings.map(item => (
            <div
              key={item.id}
              className="fashion-card"
              style={{
                background: '#0a1628',
                border: '1px solid rgba(26,111,255,0.22)',
                borderRadius: 20,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  height: 210,
                  background: 'linear-gradient(135deg, #102448, #060e1d)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={`${item.person_name} — ${item.outfit_title}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <span style={{ fontSize: 52 }}>✨</span>
                )}

                {/* Style Rating Score Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    padding: '6px 12px',
                    borderRadius: 12,
                    background: 'rgba(5,13,26,0.9)',
                    border: '1.5px solid #facc15',
                    color: '#facc15',
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  {Number(item.score).toFixed(1)} <span style={{ fontSize: 11, color: '#fff' }}>/ 10</span>
                </div>

                <span
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
                    padding: '4px 10px',
                    borderRadius: 999,
                    background: 'rgba(26,111,255,0.9)',
                    color: '#fff',
                    fontSize: 10.5,
                    fontWeight: 800,
                  }}
                >
                  {item.occasion.toUpperCase()}
                </span>
              </div>

              <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>{item.person_name}</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#9ec0ff' }}>
                  {item.outfit_title}
                </div>
                <div style={{ fontSize: 12, color: '#58a6ff', fontWeight: 600 }}>
                  Styled / Designed by: {item.designer_credit || 'Salone Couture'}
                </div>
                <p style={{ fontSize: 13, color: '#8ea8c8', lineHeight: 1.6, margin: '6px 0 0' }}>
                  &ldquo;{item.verdict}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Representatives of Sierra Leone */}
      <section id="representatives" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#facc15', marginBottom: 6 }}>
            👑 GLOBAL AMBASSADORS &amp; PAGEANT ROYALTY
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
            Representing Sierra Leone
          </h2>
          <p style={{ fontSize: 14.5, color: '#8ea8c8', margin: '6px 0 0', maxWidth: 680 }}>
            Celebrating both our Female &amp; Male Sierra Leone pageant representatives as they carry Salone fashion onto world stages.
          </p>
        </div>

        {(() => {
          const isMale = (a: FashionHubData['ambassadors'][number]) =>
            a.division === 'male' || (!a.division && a.title.toLowerCase().trim().startsWith('mr'))
          const femaleReps = hub.ambassadors.filter(a => !isMale(a))
          const maleReps = hub.ambassadors.filter(a => isMale(a))

          const renderGrid = (list: FashionHubData['ambassadors'], accent: string, label: string, fallbackEmoji: string) => (
            <div style={{ marginBottom: 34 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: `${accent}22`,
                    border: `1px solid ${accent}55`,
                    color: accent,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 1.4,
                  }}
                >
                  {label}
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
                {list.map(amb => (
                  <div
                    key={amb.id}
                    className="fashion-card"
                    style={{
                      background: `linear-gradient(155deg, ${accent}14, #081224)`,
                      border: `1px solid ${accent}4d`,
                      borderRadius: 20,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div
                      style={{
                        height: 220,
                        background: 'linear-gradient(135deg, #1a1f36, #071022)',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {amb.image_url ? (
                        <img
                          src={amb.image_url}
                          alt={`${amb.title} — ${amb.name}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <span style={{ fontSize: 54 }}>{fallbackEmoji}</span>
                      )}
                      <span
                        style={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          padding: '4px 10px',
                          borderRadius: 999,
                          background: accent,
                          color: '#050d1a',
                          fontSize: 10.5,
                          fontWeight: 900,
                        }}
                      >
                        {amb.year}
                      </span>
                    </div>

                    <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ fontSize: 11.5, color: accent, fontWeight: 800, letterSpacing: 1 }}>
                        {amb.title.toUpperCase()}
                      </div>
                      <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>{amb.name}</h3>
                      <p style={{ fontSize: 13, color: '#8ea8c8', lineHeight: 1.6, margin: '4px 0 8px', flex: 1 }}>
                        {amb.highlight}
                      </p>
                      {amb.designer_worn && (
                        <div style={{ fontSize: 12, color: '#9ec0ff', fontWeight: 600 }}>
                          {fallbackEmoji === '👑' ? '👗' : '🤵'} Wearing: {amb.designer_worn}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )

          return (
            <>
              {renderGrid(femaleReps, '#facc15', '👑 FEMALE REPRESENTATIVES (MISS SIERRA LEONE)', '👑')}
              {renderGrid(maleReps, '#38bdf8', '🤴 MALE REPRESENTATIVES (MR. SIERRA LEONE)', '🤴')}
            </>
          )
        })()}
      </section>

      {/* 4. Top 10 Fashionistas & Style Designers */}
      <section id="top-10" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
            🏆 OFFICIAL STYLE INDEX
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
            Top 10 Salone Fashionistas &amp; Designers
          </h2>
        </div>

        <div
          style={{
            background: '#081224',
            border: '1px solid rgba(26,111,255,0.24)',
            borderRadius: 20,
            overflow: 'hidden',
          }}
        >
          {sortedTop10.map((entry, idx) => {
            const rankColor =
              entry.rank === 1
                ? '#facc15'
                : entry.rank === 2
                ? '#e2e8f0'
                : entry.rank === 3
                ? '#f59e0b'
                : '#58a6ff'
            return (
              <div
                key={entry.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: '15px 22px',
                  borderBottom:
                    idx < sortedTop10.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  background: entry.rank === 1 ? 'rgba(250,204,21,0.05)' : 'transparent',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 220, flex: 1 }}>
                  <div style={{ width: 34, fontSize: 22, fontWeight: 900, color: rankColor, textAlign: 'center' }}>
                    #{entry.rank}
                  </div>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      overflow: 'hidden',
                      background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {entry.image_url ? (
                      <img
                        src={entry.image_url}
                        alt={entry.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      entry.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800 }}>{entry.name}</div>
                    <div style={{ fontSize: 12.5, color: '#8ea8c8' }}>{entry.signature_style}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(26,111,255,0.14)',
                      border: '1px solid rgba(26,111,255,0.28)',
                      color: '#9ec0ff',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {entry.category}
                  </span>
                  <div style={{ fontSize: 16, fontWeight: 900, color: '#facc15', minWidth: 62, textAlign: 'right' }}>
                    {Number(entry.score).toFixed(1)}/10
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 5. Editorial Stories (TRENDS, STYLE, DESIGNERS, CULTURE) */}
      <section id="stories" style={{ maxWidth: 1240, margin: '0 auto', padding: '64px 32px 0' }}>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: '#58a6ff', marginBottom: 6 }}>
            FASHION JOURNAL
          </div>
          <h2 style={{ fontSize: 30, fontWeight: 900, margin: 0 }}>
            Editorial Stories &amp; Trends
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 999,
                  border: '1px solid rgba(26,111,255,0.32)',
                  background: activeCategory === cat ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 0.6,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search fashion stories..."
            style={{
              width: '100%',
              maxWidth: 260,
              padding: '9px 14px',
              borderRadius: 10,
              border: '1px solid rgba(26,111,255,0.28)',
              background: '#0a1628',
              color: '#fff',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>

        {filteredPosts.length === 0 ? (
          <div
            style={{
              padding: '48px 24px',
              borderRadius: 20,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.18)',
              textAlign: 'center',
              color: '#8ea8c8',
              fontSize: 14,
            }}
          >
            No editorial fashion stories in this category yet. Post one from Admin → Fashion &amp; Style.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 22 }}>
            {featuredPost && (
              <Link
                href={`/news/${featuredPost.id}`}
                className="fashion-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 24,
                  padding: 24,
                  borderRadius: 20,
                  background: '#0a1628',
                  border: '1px solid rgba(26,111,255,0.3)',
                  textDecoration: 'none',
                  color: '#fff',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    height: 220,
                    borderRadius: 14,
                    overflow: 'hidden',
                    background: 'linear-gradient(135deg, #0b2452, #071226)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {featuredPost.cover_url ? (
                    <img
                      src={featuredPost.cover_url}
                      alt={featuredPost.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <span style={{ fontSize: 48 }}>👗</span>
                  )}
                </div>
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: '#1a6fff',
                      fontSize: 11,
                      fontWeight: 800,
                      marginBottom: 10,
                    }}
                  >
                    {getFashionCategory(featuredPost)}
                  </span>
                  <h3 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 10px' }}>{featuredPost.title}</h3>
                  <p style={{ fontSize: 14, color: '#8ea8c8', margin: '0 0 14px', lineHeight: 1.65 }}>
                    {featuredPost.excerpt || featuredPost.content?.slice(0, 160)}
                  </p>
                  <div style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700 }}>
                    Read Full Story →
                  </div>
                </div>
              </Link>
            )}

            {gridPosts.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                  gap: 22,
                }}
              >
                {gridPosts.map(post => (
                  <Link
                    key={post.id}
                    href={`/news/${post.id}`}
                    className="fashion-card"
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
                      }}
                    >
                      {post.cover_url ? (
                        <img
                          src={post.cover_url}
                          alt={post.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <span style={{ fontSize: 42 }}>✨</span>
                      )}
                    </div>
                    <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span
                        style={{
                          alignSelf: 'flex-start',
                          padding: '3px 9px',
                          borderRadius: 6,
                          background: 'rgba(26,111,255,0.16)',
                          color: '#8ec0ff',
                          fontSize: 10.5,
                          fontWeight: 800,
                        }}
                      >
                        {getFashionCategory(post)}
                      </span>
                      <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0, lineHeight: 1.35 }}>
                        {post.title}
                      </h3>
                      <p style={{ fontSize: 13, color: '#8ea8c8', margin: 0, lineHeight: 1.6, flex: 1 }}>
                        {post.excerpt || post.content?.slice(0, 120)}
                      </p>
                      <div style={{ fontSize: 12.5, color: '#58a6ff', fontWeight: 700, marginTop: 4 }}>
                        Read Story →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
