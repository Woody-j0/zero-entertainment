import Link from 'next/link'
import { supabaseServer } from '../../lib/supabaseServer'
import { getYouTubeThumbnail } from '../../lib/youtube'

export const dynamic = 'force-dynamic'

interface VideoItem {
  id: string | number
  title: string
  artist: string
  category: string
  duration: string
  views?: string
  date: string
  hot?: boolean
  new?: boolean
  emoji?: string
  youtubeUrl?: string
  thumbnailUrl?: string | null
}

const FALLBACK_VIDEOS: VideoItem[] = [
  {
    id: 'fallback-1',
    title: 'Bebe — Official Music Video',
    artist: 'Woody Astarte ft. Alabama Charm',
    category: 'MUSIC VIDEO',
    duration: '3:42',
    views: '24,500',
    date: 'May 1, 2025',
    hot: true,
    new: true,
    emoji: '🎵',
    youtubeUrl: 'https://www.youtube.com',
  },
  {
    id: 'fallback-2',
    title: 'Salone Vibes — Behind The Scenes',
    artist: 'Drizilik',
    category: 'BEHIND THE SCENES',
    duration: '8:15',
    views: '18,300',
    date: 'April 28, 2025',
    hot: true,
    new: false,
    emoji: '🎬',
    youtubeUrl: 'https://www.youtube.com',
  },
  {
    id: 'fallback-3',
    title: 'Emmerson Bockarie — Exclusive Interview',
    artist: 'Zero Entertainment',
    category: 'INTERVIEW',
    duration: '22:40',
    views: '45,100',
    date: 'April 25, 2025',
    hot: false,
    new: true,
    emoji: '🎤',
    youtubeUrl: 'https://www.youtube.com',
  },
]

const CATEGORIES = ['ALL', 'MUSIC VIDEO', 'INTERVIEW', 'BEHIND THE SCENES', 'FASHION', 'EVENT', 'COUNTDOWN']

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const resolved = await searchParams
  const activeCategory = (resolved?.category || 'ALL').toUpperCase()

  const { data: dbVideos } = await supabaseServer
    .from('articles')
    .select('*')
    .eq('category', 'VIDEOS')
    .eq('published', true)
    .order('created_at', { ascending: false })

  const mappedDbVideos: VideoItem[] = (dbVideos || []).map((v: any) => ({
    id: v.id,
    title: v.title,
    artist: v.author || 'Zero Entertainment',
    category: (v.excerpt || 'MUSIC VIDEO').toUpperCase(),
    duration: v.read_time || '3:40',
    date: v.created_at ? new Date(v.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
    hot: Boolean(v.hot),
    new: true,
    emoji: '🎬',
    youtubeUrl: v.content || 'https://www.youtube.com',
    thumbnailUrl: v.cover_url || getYouTubeThumbnail(v.content),
  }))

  const allVideos = mappedDbVideos.length > 0 ? mappedDbVideos : FALLBACK_VIDEOS
  const videos =
    activeCategory === 'ALL'
      ? allVideos
      : allVideos.filter(v => v.category === activeCategory)

  const featured = videos[0]

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh' }}>
      <style>{`
        .video-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .video-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.45) !important;
          box-shadow: 0 16px 48px rgba(26,111,255,0.18);
        }
        .play-overlay {
          transition: all 0.2s ease;
        }
        .video-card:hover .play-overlay {
          background: rgba(255,0,0,0.92) !important;
          transform: scale(1.08);
        }
      `}</style>

      {/* Header */}
      <div className="ze-section-sm" style={{
        background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
        borderBottom: '1px solid rgba(26,111,255,0.2)',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 12 }}>
            WATCH ON YOUTUBE
          </div>
          <h1 className="ze-page-title" style={{ fontSize: 52, fontWeight: 800, color: '#fff', marginBottom: 12 }}>
            Videos
          </h1>
          <p style={{ fontSize: 16, color: '#6a8aaa', maxWidth: 520 }}>
            Music videos, interviews, behind-the-scenes, and exclusive visual content. Click any video to watch on YouTube.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="ze-bar" style={{
        borderBottom: '1px solid rgba(26,111,255,0.1)',
        background: '#070f1e',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <Link
              key={cat}
              href={cat === 'ALL' ? '/videos' : `/videos?category=${encodeURIComponent(cat)}`}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                textDecoration: 'none',
                background: activeCategory === cat ? '#1a6fff' : 'rgba(26,111,255,0.08)',
                border: '1px solid rgba(26,111,255,0.25)',
                color: '#fff',
              }}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      {/* Featured + Grid */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 40px 80px' }}>
        {featured && (
          <a
            href={featured.youtubeUrl || 'https://www.youtube.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="video-card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 28,
              background: '#0a1628',
              border: '1px solid rgba(26,111,255,0.25)',
              borderRadius: 22,
              padding: 24,
              marginBottom: 40,
              textDecoration: 'none',
              color: '#fff',
              alignItems: 'center',
            }}
          >
            <div style={{
              height: 240,
              borderRadius: 16,
              overflow: 'hidden',
              position: 'relative',
              background: 'linear-gradient(135deg, #0b2452, #071226)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {featured.thumbnailUrl ? (
                <img
                  src={featured.thumbnailUrl}
                  alt={featured.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span style={{ fontSize: 56 }}>{featured.emoji || '🎬'}</span>
              )}
              <div
                className="play-overlay"
                style={{
                  position: 'absolute',
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: 'rgba(26,111,255,0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  color: '#fff',
                }}
              >
                ▶
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#58a6ff', marginBottom: 8 }}>
                FEATURED VIDEO • {featured.category}
              </div>
              <h2 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 10px' }}>{featured.title}</h2>
              <p style={{ fontSize: 14, color: '#8ea8c8', margin: '0 0 18px' }}>
                {featured.artist} • {featured.duration} • {featured.date}
              </p>
              <span style={{
                display: 'inline-block',
                padding: '10px 18px',
                borderRadius: 10,
                background: '#1a6fff',
                color: '#fff',
                fontSize: 13,
                fontWeight: 700,
              }}>
                Watch on YouTube ↗
              </span>
            </div>
          </a>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: 22,
        }}>
          {videos.map(video => (
            <a
              key={video.id}
              href={video.youtubeUrl || 'https://www.youtube.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="video-card"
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
              <div style={{
                height: 180,
                position: 'relative',
                background: 'linear-gradient(135deg, #0b2452, #071226)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {video.thumbnailUrl ? (
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: 44 }}>{video.emoji || '🎬'}</span>
                )}
                <div
                  className="play-overlay"
                  style={{
                    position: 'absolute',
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: 'rgba(26,111,255,0.85)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 17,
                    color: '#fff',
                  }}
                >
                  ▶
                </div>
                <span style={{
                  position: 'absolute',
                  bottom: 10,
                  right: 10,
                  padding: '3px 8px',
                  borderRadius: 6,
                  background: 'rgba(0,0,0,0.75)',
                  fontSize: 11,
                  fontWeight: 700,
                }}>
                  {video.duration}
                </span>
              </div>

              <div style={{ padding: 18 }}>
                <div style={{ fontSize: 11, color: '#58a6ff', fontWeight: 700, marginBottom: 6 }}>
                  {video.category} {video.hot ? '• 🔥 HOT' : ''}
                </div>
                <h3 style={{ fontSize: 16.5, fontWeight: 800, margin: '0 0 6px', lineHeight: 1.35 }}>
                  {video.title}
                </h3>
                <div style={{ fontSize: 12.5, color: '#8ea8c8' }}>
                  {video.artist} • {video.date}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
