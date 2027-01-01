'use client'

import Link from 'next/link'
import { ADMIN_THEME, btnSecondary, cardStyle } from '../_lib/adminClient'

const SITE_PAGES = [
  {
    name: 'Home Page',
    href: '/',
    adminHref: '/admin/settings',
    desc: 'Hero copy, announcement banner, maintenance mode, and trending feed.',
  },
  {
    name: 'Trending',
    href: '/trending',
    adminHref: '/admin/trending',
    desc: 'Spotlight story, hot articles, trending music, and rising artists.',
  },
  {
    name: 'Music',
    href: '/music',
    adminHref: '/admin/music',
    desc: 'Published tracks, genres, new releases, and global player audio.',
  },
  {
    name: 'Submit Music',
    href: '/submit',
    adminHref: '/admin/submissions',
    desc: 'A&R music submission portal, artist demos, and promo tier requests.',
  },
  {
    name: 'Videos',
    href: '/videos',
    adminHref: '/admin/videos',
    desc: 'Music videos, behind-the-scenes clips, and exclusive interviews.',
  },
  {
    name: 'Rankings',
    href: '/rankings',
    adminHref: '/admin/rankings',
    desc: 'Top Sierra Leone artist charts, streams, and editor notes.',
  },
  {
    name: 'News',
    href: '/news',
    adminHref: '/admin/articles',
    desc: 'Editorial articles, breaking news, and featured stories.',
  },
  {
    name: 'Coverage & Booked Events',
    href: '/coverage',
    adminHref: '/admin/coverage',
    desc: 'Indoor/outdoor captured coverage, promotions, and booked appearances.',
  },
  {
    name: 'Social Hub',
    href: '/social-hub',
    adminHref: '/admin/social-hub',
    desc: 'Connected TikTok & Facebook phone-style feed.',
  },
  {
    name: 'Sports',
    href: '/sports',
    adminHref: '/admin/sports',
    desc: 'Football, basketball, athletics, boxing, and local sports.',
  },
  {
    name: 'Events',
    href: '/events',
    adminHref: '/admin/events',
    desc: 'Concerts, premieres, festivals, and cultural gatherings.',
  },
  {
    name: 'Fashion',
    href: '/fashion',
    adminHref: '/admin/fashion',
    desc: 'Fashion trends, designer spotlights, and style stories.',
  },
  {
    name: 'Artists',
    href: '/artists',
    adminHref: '/admin/artists',
    desc: 'Artist directory, bios, verification badges, and stats.',
  },
  {
    name: 'Services & Booking',
    href: '/services',
    adminHref: '/admin/services',
    desc: 'Service packages, pricing, and client booking requests.',
  },
  {
    name: 'About Us',
    href: '/about',
    adminHref: '/admin/about',
    desc: 'Company story, mission, values, and team info.',
  },
  {
    name: 'Contact Us',
    href: '/contact',
    adminHref: '/admin/contact',
    desc: 'Messages inbox, Find Us details, contact email, phone number, and social links.',
  },
]

export default function AdminPagesDirectory() {
  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>About, Contact &amp; All Pages</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
          Every page on Zero Entertainment and its corresponding admin control section.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        {SITE_PAGES.map(page => (
          <div key={page.href} style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{page.name}</div>
              <div style={{ fontSize: 12, color: '#58a6ff', marginTop: 2 }}>{page.href}</div>
              <p style={{ fontSize: 13, color: ADMIN_THEME.textMuted, margin: '10px 0 0', lineHeight: 1.55 }}>
                {page.desc}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href={page.adminHref} style={{ ...btnSecondary, textDecoration: 'none', flex: 1, textAlign: 'center' }}>
                Manage
              </Link>
              <Link href={page.href} target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
                View ↗
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
