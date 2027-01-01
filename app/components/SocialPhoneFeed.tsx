'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { DEFAULT_SOCIAL_HUB, type SocialHubData, type SocialHubPost } from '../lib/socialHubTypes'

function extractTikTokHandle(pageUrl?: string, fallbackHandle?: string): string {
  const fromUrl = String(pageUrl || '').match(/tiktok\.com\/@([A-Za-z0-9_.-]+)/)?.[1]
  if (fromUrl) return fromUrl
  return String(fallbackHandle || '').replace(/^@/, '').trim()
}

function extractYouTubeVideoId(url?: string): string | null {
  const match = String(url || '').match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  )
  return match?.[1] || null
}

function PhoneFrame({
  platform,
  handle,
  pageUrl,
  resolvedPageUrl,
  posts,
}: {
  platform: 'facebook' | 'tiktok' | 'youtube'
  handle: string
  pageUrl: string
  resolvedPageUrl?: string
  posts: SocialHubPost[]
}) {
  const isTikTok = platform === 'tiktok'
  const isYouTube = platform === 'youtube'
  const accent = isTikTok ? '#fe2c55' : isYouTube ? '#ff0000' : '#1877f2'
  const platformName = isTikTok ? 'TikTok' : isYouTube ? 'YouTube' : 'Facebook'

  const effectiveFbUrl = resolvedPageUrl || pageUrl
  const hasCustomFbPage =
    platform === 'facebook' &&
    Boolean(effectiveFbUrl) &&
    effectiveFbUrl !== 'https://www.facebook.com' &&
    effectiveFbUrl !== 'https://facebook.com'

  const ttUniqueId = isTikTok ? extractTikTokHandle(pageUrl, handle) : ''
  const hasCustomTtPage =
    isTikTok && Boolean(ttUniqueId) && pageUrl !== 'https://www.tiktok.com'

  const hasCustomYtPage =
    isYouTube && Boolean(pageUrl) && pageUrl !== 'https://www.youtube.com' && posts.length > 0

  const canLiveEmbed = hasCustomTtPage || hasCustomYtPage
  const [showLiveEmbed, setShowLiveEmbed] = useState(
    hasCustomYtPage || (hasCustomTtPage && posts.length === 0)
  )
  const [activeYtIndex, setActiveYtIndex] = useState(0)

  useEffect(() => {
    if (hasCustomYtPage || (hasCustomTtPage && posts.length === 0)) {
      setShowLiveEmbed(true)
    }
  }, [posts.length, hasCustomTtPage, hasCustomYtPage])

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 360,
        margin: '0 auto',
        borderRadius: 38,
        padding: 12,
        background: 'linear-gradient(160deg, #16243d, #070e1c)',
        border: `2px solid ${
          isTikTok
            ? 'rgba(254,44,85,0.45)'
            : isYouTube
            ? 'rgba(255,0,0,0.45)'
            : 'rgba(24,119,242,0.45)'
        }`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 32px ${
          isTikTok
            ? 'rgba(254,44,85,0.16)'
            : isYouTube
            ? 'rgba(255,0,0,0.16)'
            : 'rgba(24,119,242,0.18)'
        }`,
      }}
    >
      {/* Inner Screen */}
      <div
        style={{
          borderRadius: 28,
          overflow: 'hidden',
          background: '#050b16',
          border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top Notch / Status Bar */}
        <div
          style={{
            padding: '10px 18px 8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 11,
            fontWeight: 700,
            color: '#9bb4d4',
            background: '#081122',
          }}
        >
          <span>9:41</span>
          <div
            style={{
              width: 72,
              height: 16,
              borderRadius: 999,
              background: '#02060d',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          />
          <span>5G • 100%</span>
        </div>

        {/* Account Header */}
        <div
          style={{
            padding: '12px 16px',
            background: '#0a1628',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  background: accent,
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 800,
                }}
              >
                {platformName}
              </span>
              <span style={{ fontSize: 11, color: '#58a6ff', fontWeight: 700 }}>✓ Official</span>
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: '#fff',
                marginTop: 4,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {handle}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {canLiveEmbed && posts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowLiveEmbed(v => !v)}
                style={{
                  padding: '5px 9px',
                  borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.08)',
                  color: '#cfe0ff',
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {showLiveEmbed ? 'Cards' : 'Live'}
              </button>
            )}
            <a
              href={pageUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                background: accent,
                color: '#fff',
                fontSize: 11.5,
                fontWeight: 800,
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              Open ↗
            </a>
          </div>
        </div>

        {/* Scrollable Mobile Feed */}
        {showLiveEmbed && hasCustomTtPage ? (
          <div style={{ height: 450, background: '#fff', overflowY: 'auto' }}>
            <iframe
              title={`TikTok Live Feed @${ttUniqueId}`}
              src={`https://www.tiktok.com/embed/@${encodeURIComponent(ttUniqueId)}`}
              width="100%"
              height="450"
              style={{ border: 'none', display: 'block' }}
              allow="encrypted-media; autoplay; fullscreen"
            />
          </div>
        ) : showLiveEmbed && hasCustomYtPage ? (
          <div
            style={{
              height: 450,
              background: '#0f0f0f',
              color: '#fff',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
            }}
          >
            {/* Native YouTube Channel Bar */}
            <div
              style={{
                padding: '10px 14px',
                background: '#181818',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#ff0000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 13,
                    flexShrink: 0,
                  }}
                >
                  ▶
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {handle}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#aaaaaa' }}>
                    {posts.length} recent uploads
                  </div>
                </div>
              </div>
              <a
                href={`${pageUrl}${pageUrl.includes('?') ? '&' : '?'}sub_confirmation=1`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  background: '#ff0000',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 800,
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                Subscribe
              </a>
            </div>

            {/* Active Embedded YouTube Player */}
            {(() => {
              const activePost = posts[activeYtIndex] || posts[0]
              const videoId = extractYouTubeVideoId(activePost?.post_url)
              return (
                <>
                  {videoId && (
                    <div style={{ width: '100%', aspectRatio: '16 / 9', background: '#000', flexShrink: 0 }}>
                      <iframe
                        title={activePost.title}
                        src={`https://www.youtube.com/embed/${videoId}`}
                        width="100%"
                        height="100%"
                        style={{ border: 'none', display: 'block' }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  {/* Scrollable YouTube Video List */}
                  <div style={{ padding: 10, display: 'grid', gap: 8 }}>
                    {posts.map((post, idx) => {
                      const isActive = idx === activeYtIndex
                      return (
                        <div
                          key={post.id}
                          style={{
                            display: 'flex',
                            gap: 10,
                            padding: 8,
                            borderRadius: 10,
                            background: isActive ? 'rgba(255,0,0,0.14)' : '#1a1a1a',
                            border: isActive ? '1px solid rgba(255,0,0,0.45)' : '1px solid rgba(255,255,255,0.06)',
                            alignItems: 'center',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setActiveYtIndex(idx)}
                            style={{
                              width: 96,
                              height: 54,
                              borderRadius: 8,
                              overflow: 'hidden',
                              border: 'none',
                              padding: 0,
                              background: '#000',
                              flexShrink: 0,
                              cursor: 'pointer',
                              position: 'relative',
                            }}
                          >
                            {post.thumbnail_url ? (
                              <img
                                src={post.thumbnail_url}
                                alt={post.title}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              />
                            ) : (
                              <span style={{ color: '#fff', fontSize: 18 }}>▶</span>
                            )}
                          </button>

                          <div style={{ minWidth: 0, flex: 1 }}>
                            <button
                              type="button"
                              onClick={() => setActiveYtIndex(idx)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                padding: 0,
                                textAlign: 'left',
                                color: '#fff',
                                fontSize: 12,
                                fontWeight: 700,
                                lineHeight: 1.3,
                                cursor: 'pointer',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {post.title}
                            </button>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, fontSize: 10.5, color: '#aaaaaa' }}>
                              <span>{post.posted_at}</span>
                              <a
                                href={post.post_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: '#ff6b6b', fontWeight: 700, textDecoration: 'none' }}
                              >
                                YouTube ↗
                              </a>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )
            })()}
          </div>
        ) : (
          <div
            style={{
              height: 450,
              overflowY: 'auto',
              scrollSnapType: 'y proximity',
              background: platform === 'facebook' ? '#18191a' : '#050b16',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Native Facebook Page Header inside Phone */}
            {platform === 'facebook' && (
              <div
                style={{
                  background: '#242526',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  padding: '14px 14px 12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1877f2, #0a4eb5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: 18,
                        color: '#fff',
                        flexShrink: 0,
                      }}
                    >
                      f
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#e4e6eb', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {handle}
                        </span>
                        <span style={{ color: '#2d88ff', fontSize: 12 }}>✓</span>
                      </div>
                      <div style={{ fontSize: 11, color: '#b0b3b8' }}>
                        Official Facebook Page • Sierra Leone
                      </div>
                    </div>
                  </div>
                  <a
                    href={effectiveFbUrl || pageUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: '#1877f2',
                      color: '#fff',
                      fontSize: 11.5,
                      fontWeight: 800,
                      textDecoration: 'none',
                      flexShrink: 0,
                    }}
                  >
                    Follow
                  </a>
                </div>

                {/* Quick Facebook Tabs */}
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  {[
                    { label: 'Posts', href: effectiveFbUrl || pageUrl },
                    { label: 'Videos', href: effectiveFbUrl || pageUrl },
                    { label: 'Reels', href: effectiveFbUrl || pageUrl },
                  ].map(tab => (
                    <a
                      key={tab.label}
                      href={tab.href || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        padding: '5px 8px',
                        borderRadius: 8,
                        background: 'rgba(255,255,255,0.06)',
                        color: '#e4e6eb',
                        fontSize: 11,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      {tab.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div style={{ padding: 12, display: 'grid', gap: 12 }}>
            {posts.length === 0 ? (
              <div style={{ display: 'grid', gap: 12 }}>
                {[
                  {
                    tag: 'LIVE UPDATES',
                    icon: '📢',
                    title: `${handle} — Latest Facebook Posts`,
                    desc: 'Catch breaking Salone entertainment updates, artist announcements, and trending news on our Facebook page.',
                    cta: 'View Posts on Facebook ↗',
                  },
                  {
                    tag: 'VIDEOS & REELS',
                    icon: '🎬',
                    title: 'Event Coverage & Exclusive Clips',
                    desc: 'Watch live-streamed shows, street interviews, and behind-the-scenes reels from the Zero Entertainment team.',
                    cta: 'Watch Videos on Facebook ↗',
                  },
                  {
                    tag: 'COMMUNITY',
                    icon: '🤝',
                    title: 'Connect & Follow Our Page',
                    desc: 'Join the conversation, share your favorite tracks, and stay updated with Sierra Leone entertainment.',
                    cta: 'Open Facebook Page ↗',
                  },
                ].map(card => (
                  <a
                    key={card.tag}
                    href={pageUrl || effectiveFbUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'block',
                      padding: 14,
                      borderRadius: 14,
                      background: platform === 'facebook' ? '#242526' : '#0b172c',
                      border: '1px solid rgba(24,119,242,0.28)',
                      textDecoration: 'none',
                      color: '#fff',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.2, color: '#4599ff' }}>
                        {card.tag}
                      </span>
                      <span style={{ fontSize: 16 }}>{card.icon}</span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>{card.title}</div>
                    <p style={{ fontSize: 12, color: '#b0b3b8', margin: '0 0 10px', lineHeight: 1.5 }}>
                      {card.desc}
                    </p>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4599ff' }}>{card.cta}</div>
                  </a>
                ))}
              </div>
            ) : (
              posts.map(post => {
                const targetUrl = post.post_url || pageUrl || '#'
                return (
                  <a
                    key={post.id}
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      scrollSnapAlign: 'start',
                      display: 'block',
                      borderRadius: 16,
                      overflow: 'hidden',
                      background: '#0b172c',
                      border: '1px solid rgba(255,255,255,0.08)',
                      textDecoration: 'none',
                      color: '#fff',
                    }}
                  >
                    <div
                      style={{
                        height: isTikTok ? 210 : 165,
                        position: 'relative',
                        background: isTikTok
                          ? 'linear-gradient(135deg, #1b0b18, #0b1c36)'
                          : isYouTube
                          ? 'linear-gradient(135deg, #2b0909, #0b1c36)'
                          : 'linear-gradient(135deg, #0a224d, #071226)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {post.thumbnail_url ? (
                        <img
                          src={post.thumbnail_url}
                          alt={post.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <span style={{ fontSize: 40 }}>{post.is_video ? '🎬' : '📸'}</span>
                      )}

                      {post.is_video && (
                        <div
                          style={{
                            position: 'absolute',
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'rgba(5,13,26,0.8)',
                            border: `2px solid ${accent}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontSize: 16,
                          }}
                        >
                          ▶
                        </div>
                      )}

                      <span
                        style={{
                          position: 'absolute',
                          bottom: 8,
                          right: 8,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: 'rgba(5,13,26,0.82)',
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: '#dbeafe',
                        }}
                      >
                        Watch on {platformName} ↗
                      </span>
                    </div>

                    <div style={{ padding: 12 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4, lineHeight: 1.3 }}>
                        {post.title}
                      </div>
                      <p
                        style={{
                          fontSize: 12,
                          color: '#9bb4d4',
                          margin: '0 0 8px',
                          lineHeight: 1.5,
                        }}
                      >
                        {post.caption}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 11,
                          color: '#6e8db3',
                        }}
                      >
                        <span>{post.stats_label}</span>
                        <span>{post.posted_at}</span>
                      </div>
                    </div>
                  </a>
                )
              })
            )}
            </div>
          </div>
        )}

        {/* Bottom Home Indicator */}
        <div style={{ padding: '8px 0 10px', display: 'flex', justifyContent: 'center', background: '#070f1e' }}>
          <div style={{ width: 110, height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.22)' }} />
        </div>
      </div>
    </div>
  )
}

export default function SocialPhoneFeed({
  initialData,
  showHubLink = false,
}: {
  initialData?: SocialHubData
  showHubLink?: boolean
}) {
  const [data, setData] = useState<SocialHubData>(initialData || DEFAULT_SOCIAL_HUB)

  useEffect(() => {
    if (initialData) return
    let cancelled = false
    fetch('/api/social-hub')
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (!cancelled && json?.data) {
          setData(json.data)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [initialData])

  const publishedPosts = (data.posts || []).filter(p => p.published !== false)
  const fbPosts = publishedPosts.filter(p => p.platform === 'facebook')
  const ttPosts = publishedPosts.filter(p => p.platform === 'tiktok')
  const ytPosts = publishedPosts.filter(p => p.platform === 'youtube')

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <PhoneFrame
          platform="tiktok"
          handle={data.tiktokHandle}
          pageUrl={data.tiktokPageUrl}
          posts={ttPosts}
        />
        <PhoneFrame
          platform="facebook"
          handle={data.facebookHandle}
          pageUrl={data.facebookPageUrl}
          resolvedPageUrl={data.resolvedFacebookUrl}
          posts={fbPosts}
        />
        <PhoneFrame
          platform="youtube"
          handle={data.youtubeHandle}
          pageUrl={data.youtubePageUrl}
          posts={ytPosts}
        />
      </div>

      {showHubLink && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link
            href="/social-hub"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              borderRadius: 12,
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(26,111,255,0.35)',
            }}
          >
            Open Full Social Hub →
          </Link>
        </div>
      )}
    </div>
  )
}
