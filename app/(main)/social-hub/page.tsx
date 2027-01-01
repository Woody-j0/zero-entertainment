import { syncSocialHubFeeds } from '../../lib/socialSync'
import SocialPhoneFeed from '../../components/SocialPhoneFeed'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Social Hub — Zero Entertainment',
  description:
    'Scroll through Zero Entertainment recent TikTok, Facebook, and YouTube posts and videos. Click any video to watch directly on our official account.',
}

export default async function SocialHubPage() {
  const data = await syncSocialHubFeeds(false)

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff', paddingBottom: 80 }}>
      <section
        style={{
          background:
            'radial-gradient(circle at 80% 20%, rgba(26,111,255,0.22), transparent 55%), linear-gradient(135deg, #060f20, #0a224d)',
          borderBottom: '1px solid rgba(26,111,255,0.22)',
          padding: '64px 32px 44px',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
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
            📱 OFFICIAL SOCIAL CHANNELS • TIKTOK, FACEBOOK &amp; YOUTUBE
          </div>
          <h1 style={{ fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: 900, margin: '0 0 12px', lineHeight: 1.06 }}>
            Zero Entertainment Social Hub
          </h1>
          <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 640, margin: '0 auto 24px', lineHeight: 1.7 }}>
            Scroll inside any phone below to browse our latest TikTok clips, Facebook posts, and YouTube videos. Click any video or post to open it directly on our official account.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <a
              href={data.tiktokPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                background: '#fe2c55',
                color: '#fff',
                fontSize: 13,
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              TikTok ({data.tiktokHandle}) ↗
            </a>
            <a
              href={data.facebookPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                background: '#1877f2',
                color: '#fff',
                fontSize: 13,
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              Facebook ({data.facebookHandle}) ↗
            </a>
            <a
              href={data.youtubePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '10px 18px',
                borderRadius: 999,
                background: '#ff0000',
                color: '#fff',
                fontSize: 13,
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              YouTube ({data.youtubeHandle}) ↗
            </a>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 1220, margin: '0 auto', padding: '48px 24px 0' }}>
        <SocialPhoneFeed initialData={data} />
      </section>
    </div>
  )
}
