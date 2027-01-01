'use client'

import Link from 'next/link'
import SocialPhoneFeed from './SocialPhoneFeed'

const SECTIONS = [
  { icon: '🎵', label: 'Music', href: '/music', desc: 'Latest releases and singles from SL artists' },
  { icon: '🎬', label: 'Videos', href: '/videos', desc: 'Music videos and exclusive visual content' },
  { icon: '📰', label: 'News', href: '/news', desc: 'Breaking entertainment news from Sierra Leone' },
  { icon: '🎤', label: 'Artists', href: '/artists', desc: 'Profiles and discographies of SL talent' },
  { icon: 'ℹ️', label: 'About', href: '/about', desc: 'Our story, mission and the team behind Zero Entertainment' },
  { icon: '📩', label: 'Contact', href: '/contact', desc: 'Get in touch with the Zero Entertainment team' },
]

const POSTS = [
  { id: 1, time: '1 hour ago', content: 'Huge congratulations to Drizilik on the new album drop! Pure Salone vibes!', likes: 342, comments: 47 },
  { id: 2, time: '3 hours ago', content: 'Sierra Leone Music Awards nominations are OPEN! Vote for your favourite artists.', likes: 891, comments: 203 },
  { id: 3, time: 'Yesterday', content: 'Freetown Fashion Week 2025 is officially confirmed. The culture is about to POP!', likes: 567, comments: 89 },
]

export default function Explore() {
  return (
    <div>

      <section className="ze-section" style={{ background: '#070f1e' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 44 }}>
            <p style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8 }}>
              EVERYTHING IN ONE PLACE
            </p>
            <h2 className="ze-section-title" style={{ fontSize: 40, fontWeight: 800, color: '#fff' }}>
              Explore Zero Entertainment
            </h2>
            <p style={{ fontSize: 15, color: '#4a6a8a', marginTop: 12 }}>
              Every aspect of Sierra Leone entertainment all in one place
            </p>
          </div>

          <div className="ze-explore-grid">
            {SECTIONS.map(sec => (
              <Link
                key={sec.label}
                href={sec.href}
                style={{
                  background: 'rgba(26,111,255,0.06)',
                  border: '1px solid rgba(26,111,255,0.1)',
                  borderRadius: 20,
                  padding: '32px 24px',
                  textAlign: 'center',
                  display: 'block',
                  textDecoration: 'none',
                }}
              >
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: 'rgba(26,111,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  margin: '0 auto 16px',
                }}>
                  {sec.icon}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 8, color: '#e8f0ff' }}>
                  {sec.label}
                </h3>
                <p style={{ fontSize: 12, color: '#4a6a8a', lineHeight: 1.6 }}>
                  {sec.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ze-section" style={{ background: '#050d1a' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ marginBottom: 40, textAlign: 'center' }}>
            <p style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8 }}>
              STAY CONNECTED • TIKTOK, FACEBOOK &amp; YOUTUBE
            </p>
            <h2 className="ze-section-title" style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 10 }}>
              Zero Entertainment Social Hub
            </h2>
            <p style={{ fontSize: 14.5, color: '#6a8aaa', maxWidth: 580, margin: '0 auto' }}>
              Scroll inside any phone to view our latest TikTok, Facebook, and YouTube posts. Click any video to watch directly on our official account.
            </p>
          </div>

          <SocialPhoneFeed showHubLink />
        </div>
      </section>

    </div>
  )
}