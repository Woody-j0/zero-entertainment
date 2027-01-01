'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SideNav from './SideNav'
import BrandLogo from './BrandLogo'

const NAV_LINKS = [
  { name: 'Trending', href: '/trending' },
  { name: 'Music', href: '/music' },
  { name: 'Videos', href: '/videos' },
  { name: 'Rankings', href: '/rankings' },
  { name: 'News', href: '/news' },
  { name: 'Coverage', href: '/coverage' },
  { name: 'Services', href: '/services' },
  { name: 'About', href: '/about' },
]

interface SocialLinks {
  facebookUrl?: string
  tiktokUrl?: string
  instagramUrl?: string
  youtubeUrl?: string
}

export default function Navbar({ socialLinks }: { socialLinks?: SocialLinks }) {
  const [scrolled, setScrolled] = useState(false)
  const [sideNavOpen, setSideNavOpen] = useState(false)

  const socials = [
    {
      name: 'Facebook',
      href: socialLinks?.facebookUrl || 'https://facebook.com',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      href: socialLinks?.tiktokUrl || 'https://tiktok.com',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.6 6.7a4.8 4.8 0 0 1-3.1-4.5h-3.1v13.1a2.8 2.8 0 1 1-2.8-2.8c.3 0 .6 0 .8.1V9.4a6 6 0 0 0-.8-.1 5.9 5.9 0 1 0 5.9 5.9V8.7a7.8 7.8 0 0 0 4.6 1.5V7.1c-.5 0-1-.1-1.5-.4z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      href: socialLinks?.instagramUrl || 'https://instagram.com',
      icon: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      href: socialLinks?.youtubeUrl || 'https://youtube.com',
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      ),
    },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <SideNav isOpen={sideNavOpen} onClose={() => setSideNavOpen(false)} />

      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        background: scrolled ? 'rgba(5,13,26,0.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled
          ? '1px solid rgba(26,111,255,0.2)'
          : '1px solid transparent',
        transition: 'all 0.4s ease',
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1280,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 70,
        }}>

          {/* Left: Hamburger + Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Hamburger */}
            <button
              id="hamburger-menu-btn"
              onClick={() => setSideNavOpen(true)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                padding: 6,
              }}
            >
              <span style={{ width: 22, height: 2, background: '#1a6fff', borderRadius: 2, display: 'block' }} />
              <span style={{ width: 16, height: 2, background: '#1a6fff', borderRadius: 2, display: 'block' }} />
              <span style={{ width: 22, height: 2, background: '#1a6fff', borderRadius: 2, display: 'block' }} />
            </button>

            {/* Logo */}
            <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandLogo size={42} alt="Zero Entertainment logo" />
              <div>
                <div style={{
                  fontSize: 15,
                  fontWeight: 900,
                  letterSpacing: 1.5,
                  color: '#fff',
                  lineHeight: 1,
                  fontFamily: 'Montserrat, sans-serif',
                }}>ZERO</div>
                <div style={{
                  fontSize: 8,
                  color: '#1a6fff',
                  letterSpacing: 3.5,
                  fontFamily: 'Montserrat, sans-serif',
                }}>ENTERTAINMENT</div>
              </div>
            </Link>

            {/* Social Media Links */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginLeft: 8,
                paddingLeft: 12,
                borderLeft: '1px solid rgba(26,111,255,0.2)',
              }}
            >
              {socials.map(social => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.name}
                  aria-label={social.name}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(26,111,255,0.1)',
                    border: '1px solid rgba(26,111,255,0.22)',
                    color: '#9ab0cc',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = '#fff'
                    e.currentTarget.style.background = 'rgba(26,111,255,0.32)'
                    e.currentTarget.style.borderColor = '#1a6fff'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = '#9ab0cc'
                    e.currentTarget.style.background = 'rgba(26,111,255,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(26,111,255,0.22)'
                  }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Desktop Nav Links (shifted right) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            marginLeft: 'auto',
            marginRight: 22,
          }}>
            {NAV_LINKS.map(link => (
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
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = '#1a6fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#9ab0cc')}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right: Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/submit" style={{
              padding: '7px 16px',
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              border: 'none',
              borderRadius: 8,
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 4px 20px rgba(26,111,255,0.35)',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}>
              Submit Music
            </Link>
          </div>

        </div>
      </nav>
    </>
  )
}
