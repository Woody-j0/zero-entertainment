import Link from 'next/link'
import Navbar from '../components/Navbar'
import NewsTicker from '../components/NewsTicker'
import Footer from '../components/Footer'
import { readSiteSettings } from '../api/site-settings/route'

export const dynamic = 'force-dynamic'

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await readSiteSettings()

  if (settings.maintenanceMode) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#050d1a',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            maxWidth: 520,
            background: '#0a1628',
            border: '1px solid rgba(26,111,255,0.28)',
            borderRadius: 20,
            padding: 36,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: '#1a6fff', marginBottom: 12 }}>
            {settings.siteName}
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>We&apos;ll Be Right Back</h1>
          <p style={{ color: '#8ea8c8', fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
            {settings.maintenanceMessage}
          </p>
          <Link
            href="/admin"
            style={{
              display: 'inline-block',
              padding: '10px 18px',
              borderRadius: 10,
              background: 'rgba(26,111,255,0.16)',
              border: '1px solid rgba(26,111,255,0.35)',
              color: '#9ec0ff',
              fontSize: 13,
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Admin Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      {settings.announcementEnabled && settings.announcementText && (
        <div
          style={{
            background: 'linear-gradient(90deg, #0b2d6b, #1a6fff, #0b2d6b)',
            color: '#fff',
            textAlign: 'center',
            padding: '8px 16px',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {settings.announcementLink ? (
            <Link href={settings.announcementLink} style={{ color: '#fff', textDecoration: 'underline' }}>
              {settings.announcementText}
            </Link>
          ) : (
            <span>{settings.announcementText}</span>
          )}
        </div>
      )}
      <NewsTicker />
      <Navbar
        socialLinks={{
          facebookUrl: settings.facebookUrl,
          tiktokUrl: settings.tiktokUrl,
          instagramUrl: settings.instagramUrl,
          youtubeUrl: settings.youtubeUrl,
        }}
      />
      {children}
      <Footer />
    </>
  )
}
