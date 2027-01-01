'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface NewsArticle {
  id: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  read_time: string
  hot: boolean
  featured: boolean
  published: boolean
  cover_url?: string
  created_at: string
  updated_at: string
}

const CATEGORIES = ['ALL', 'NEWS', 'FASHION', 'MUSIC', 'ARTISTS', 'ENTERTAINMENT', 'VIDEOS']

function matchesCategory(articleCategory: string | undefined, selected: string): boolean {
  if (selected === 'ALL') return true
  const norm = (articleCategory || '').trim().toUpperCase()
  if (norm === selected) return true
  if (selected === 'ARTISTS' && norm === 'ARTIST') return true
  if (selected === 'VIDEOS' && norm === 'VIDEO') return true
  if (selected === 'NEWS' && (norm === 'GENERAL' || norm === 'BREAKING')) return true
  return false
}

export default function NewsClient({
  articles,
  initialCategory = 'ALL',
}: {
  articles: NewsArticle[]
  initialCategory?: string
}) {
  const normalizedInitial = CATEGORIES.includes(initialCategory.toUpperCase())
    ? initialCategory.toUpperCase()
    : 'ALL'
  const [selectedCategory, setSelectedCategory] = useState<string>(normalizedInitial)

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const cat of CATEGORIES) {
      map[cat] =
        cat === 'ALL'
          ? articles.length
          : articles.filter((a) => matchesCategory(a.category, cat)).length
    }
    return map
  }, [articles])

  const filteredArticles = useMemo(
    () => articles.filter((a) => matchesCategory(a.category, selectedCategory)),
    [articles, selectedCategory]
  )

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (cat === 'ALL') {
        url.searchParams.delete('category')
      } else {
        url.searchParams.set('category', cat)
      }
      window.history.replaceState({}, '', url.toString())
    }
  }

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh' }}>
      <style>{`
        .news-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .news-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.4) !important;
          box-shadow: 0 16px 48px rgba(26,111,255,0.15);
        }
        .cat-btn {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .cat-btn:hover {
          background: rgba(26,111,255,0.25) !important;
          color: #fff !important;
        }
        .featured-news-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          align-items: center;
        }
        @media (max-width: 860px) {
          .featured-news-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }
      `}</style>

      {/* Page Header */}
      <div
        className="ze-section-sm"
        style={{
          background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
          borderBottom: '1px solid rgba(26,111,255,0.2)',
        }}
      >
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 12 }}>
            STAY INFORMED
          </div>
          <h1 className="ze-page-title" style={{ fontSize: 52, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Entertainment News
          </h1>
          <p style={{ fontSize: 16, color: '#6a8aaa', maxWidth: 500 }}>
            Breaking news, updates and stories from Sierra Leone entertainment scene
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div
        className="ze-bar"
        style={{
          borderBottom: '1px solid rgba(26,111,255,0.1)',
          background: '#070f1e',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className="cat-btn"
                aria-pressed={isActive}
                style={{
                  padding: '8px 20px',
                  background: isActive ? '#1a6fff' : 'rgba(26,111,255,0.1)',
                  border: isActive
                    ? '1px solid #3b82f6'
                    : '1px solid rgba(26,111,255,0.2)',
                  borderRadius: 100,
                  color: isActive ? '#fff' : '#8aa8c8',
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{cat}</span>
                <span
                  style={{
                    fontSize: 10,
                    opacity: isActive ? 0.95 : 0.7,
                    background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(26,111,255,0.15)',
                    padding: '1px 6px',
                    borderRadius: 999,
                  }}
                >
                  {counts[cat] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Articles */}
      <div className="ze-section-sm">
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          {filteredArticles.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '80px 40px',
                color: '#3a6a9a',
                background: 'rgba(26,111,255,0.03)',
                border: '1px solid rgba(26,111,255,0.12)',
                borderRadius: 20,
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>📰</div>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#cfe0f5', marginBottom: 8 }}>
                {selectedCategory === 'ALL'
                  ? 'No articles yet'
                  : `No ${selectedCategory} articles yet`}
              </h2>
              <p style={{ fontSize: 14, color: '#6a8aaa', marginBottom: 20 }}>
                {selectedCategory === 'ALL'
                  ? 'Articles posted from the admin dashboard will appear here.'
                  : `Articles published under the ${selectedCategory} category will appear here.`}
              </p>
              {selectedCategory !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory('ALL')}
                  style={{
                    padding: '10px 22px',
                    background: '#1a6fff',
                    border: 'none',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  View All Articles ({articles.length})
                </button>
              )}
            </div>
          ) : (
            <div>
              {/* Featured top article */}
              {filteredArticles[0] && (
                <div
                  className="news-card featured-news-grid"
                  style={{
                    background: 'linear-gradient(135deg, #0a2a5e, #0d1f42)',
                    border: '1px solid rgba(26,111,255,0.3)',
                    borderRadius: 20,
                    padding: 40,
                    marginBottom: 32,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                      <span
                        style={{
                          background: 'rgba(26,111,255,0.2)',
                          color: '#1a6fff',
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '4px 12px',
                          borderRadius: 6,
                          letterSpacing: 1,
                        }}
                      >
                        {filteredArticles[0].category}
                      </span>
                      {filteredArticles[0].hot && (
                        <span
                          style={{
                            background: 'rgba(255,60,60,0.15)',
                            color: '#ff6060',
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '4px 12px',
                            borderRadius: 6,
                          }}
                        >
                          BREAKING
                        </span>
                      )}
                    </div>
                    <h2
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        color: '#fff',
                        marginBottom: 16,
                        lineHeight: 1.3,
                      }}
                    >
                      {filteredArticles[0].title}
                    </h2>
                    <p
                      style={{
                        fontSize: 14,
                        color: '#6a8aaa',
                        lineHeight: 1.8,
                        marginBottom: 24,
                      }}
                    >
                      {filteredArticles[0].excerpt}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                      <span style={{ fontSize: 12, color: '#3a6a9a' }} suppressHydrationWarning>
                        {new Date(filteredArticles[0].created_at).toLocaleDateString('en-US', {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <span style={{ fontSize: 12, color: '#3a6a9a' }}>
                        {filteredArticles[0].read_time}
                      </span>
                    </div>
                    <Link
                      href={`/news/${filteredArticles[0].id}`}
                      style={{
                        padding: '12px 28px',
                        background: '#1a6fff',
                        borderRadius: 8,
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 700,
                        textDecoration: 'none',
                        display: 'inline-block',
                      }}
                    >
                      Read Full Story
                    </Link>
                  </div>
                  <div
                    style={{
                      background: 'rgba(26,111,255,0.1)',
                      borderRadius: 16,
                      height: 280,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 80,
                      border: '1px solid rgba(26,111,255,0.2)',
                    }}
                  >
                    {filteredArticles[0].cover_url ? (
                      <img
                        src={filteredArticles[0].cover_url}
                        alt={filteredArticles[0].title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      '📰'
                    )}
                  </div>
                </div>
              )}

              {/* Rest of articles */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: 24,
                }}
              >
                {filteredArticles.slice(1).map((article) => (
                  <div
                    key={article.id}
                    className="news-card"
                    style={{
                      background: 'linear-gradient(135deg, rgba(26,111,255,0.05), rgba(5,13,26,0.9))',
                      border: '1px solid rgba(26,111,255,0.12)',
                      borderRadius: 20,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {article.cover_url && (
                      <div
                        style={{
                          height: 190,
                          width: '100%',
                          overflow: 'hidden',
                          borderBottom: '1px solid rgba(26,111,255,0.12)',
                        }}
                      >
                        <img
                          src={article.cover_url}
                          alt={article.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </div>
                    )}
                    <div style={{ padding: 28, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 16,
                        }}
                      >
                        <span
                          style={{
                            background: 'rgba(26,111,255,0.15)',
                            color: '#1a6fff',
                            fontSize: 10,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 6,
                            letterSpacing: 1,
                          }}
                        >
                          {article.category}
                        </span>
                        {article.hot && (
                          <span
                            style={{
                              background: 'rgba(255,60,60,0.15)',
                              color: '#ff6060',
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '4px 10px',
                              borderRadius: 6,
                            }}
                          >
                            HOT
                          </span>
                        )}
                      </div>
                      <h3
                        style={{
                          fontSize: 17,
                          fontWeight: 700,
                          color: '#e8f0ff',
                          marginBottom: 12,
                          lineHeight: 1.4,
                        }}
                      >
                        {article.title}
                      </h3>
                      <p
                        style={{
                          fontSize: 13,
                          color: '#6a8aaa',
                          lineHeight: 1.7,
                          marginBottom: 20,
                        }}
                      >
                        {article.excerpt}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: 16,
                          marginTop: 'auto',
                          borderTop: '1px solid rgba(26,111,255,0.08)',
                        }}
                      >
                        <div style={{ display: 'flex', gap: 12 }}>
                          <span style={{ fontSize: 11, color: '#3a6a9a' }} suppressHydrationWarning>
                            {new Date(article.created_at).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                          <span style={{ fontSize: 11, color: '#3a6a9a' }}>{article.read_time}</span>
                        </div>
                        <Link
                          href={`/news/${article.id}`}
                          style={{
                            fontSize: 12,
                            color: '#1a6fff',
                            textDecoration: 'none',
                            fontWeight: 600,
                          }}
                        >
                          Read More →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
