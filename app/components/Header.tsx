// app/components/Header.tsx
'use client';

import Link from 'next/link';
import BrandLogo from './BrandLogo';

const NAV_LINKS = [
  { name: 'Trending', href: '/trending' },
  { name: 'Music', href: '/music' },
  { name: 'Videos', href: '/videos' },
  { name: 'Rankings', href: '/rankings' },
  { name: 'News', href: '/news' },
  { name: 'Coverage', href: '/coverage' },
  { name: 'Services', href: '/services' },
  { name: 'About', href: '/about' },
];

export default function Header() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: 'rgba(5,13,26,0.97)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(26,111,255,0.2)',
        padding: '0 24px',
        height: 70,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Link href='/' style={{ display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
        <BrandLogo size={42} alt='Zero Entertainment logo' />
        <div style={{ display: 'block' }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 1,
              color: '#fff',
              lineHeight: 1,
              fontFamily: 'Montserrat, sans-serif',
            }}
          >
            ZERO
          </div>
          <div
            style={{
              fontSize: 9,
              color: '#1a6fff',
              letterSpacing: 3,
              fontFamily: 'Montserrat, sans-serif',
            }}
          >
            ENTERTAINMENT
          </div>
        </div>
      </Link>
      <nav style={{ display: 'flex', gap: 24 }}>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            style={{
              color: '#9ab0cc',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: 0.5,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#1a6fff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#9ab0cc')}
          >
            {link.name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
