'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import BrandLogo from './BrandLogo'

interface SideNavProps {
  isOpen: boolean
  onClose: () => void
}

const SECTIONS = [
  {
    title: 'DISCOVER',
    links: [
      { name: 'Artists', href: '/artists', icon: '🎤' },
      { name: 'Events', href: '/events', icon: '🎫' },
      { name: 'Fashion', href: '/fashion', icon: '✨' },
      { name: 'Sports', href: '/sports', icon: '⚽' },
    ],
  },
  {
    title: 'PLATFORM',
    links: [
      { name: 'Trending', href: '/trending', icon: '🔥' },
      { name: 'Music', href: '/music', icon: '🎵' },
      { name: 'Videos', href: '/videos', icon: '🎬' },
      { name: 'Rankings', href: '/rankings', icon: '🏆' },
      { name: 'Coverage', href: '/coverage', icon: '📸' },
      { name: 'Social Hub', href: '/social-hub', icon: '📱' },
      { name: 'News', href: '/news', icon: '📰' },
    ],
  },
  {
    title: 'COMPANY',
    links: [
      { name: 'Services', href: '/services', icon: '⚡' },
      { name: 'About Us', href: '/about', icon: 'ℹ️' },
      { name: 'Contact Us', href: '/contact', icon: '📧' },
    ],
  },
]

export default function SideNav({ isOpen, onClose }: SideNavProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => { document.body.style.overflow = 'auto' }
  }, [isOpen])

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0, left: 0,
          width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 2000,
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? 'visible' : 'hidden',
          transition: 'all 0.3s ease',
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        top: 0, left: 0,
        width: 'min(300px, 86vw)',
        height: '100dvh',
        background: '#050d1a',
        borderRight: '1px solid rgba(26,111,255,0.15)',
        zIndex: 2001,
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        padding: '32px 0',
        overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ padding: '0 28px', marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BrandLogo size={34} alt="Zero Entertainment Logo" />
            <div>
              <div style={{ fontSize: 13, fontWeight: 900, letterSpacing: 1.5, color: '#fff' }}>ZERO</div>
              <div style={{ fontSize: 7, color: '#1a6fff', letterSpacing: 3 }}>ENTERTAINMENT</div>
            </div>
          </div>
          <button
            id="sidenav-close-btn"
            onClick={onClose}
            style={{
              background: 'rgba(26,111,255,0.1)',
              border: '1px solid rgba(26,111,255,0.2)',
              borderRadius: '50%',
              width: 32, height: 32,
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              transition: 'all 0.2s',
            }}
          >
            ×
          </button>
        </div>

        {/* Nav Sections */}
        <div style={{ flex: 1 }}>
          {SECTIONS.map((section) => (
            <div key={section.title} style={{ marginBottom: 32, padding: '0 28px' }}>
              <h3 style={{
                fontSize: 10,
                color: '#1a6fff',
                letterSpacing: 2.5,
                fontWeight: 700,
                marginBottom: 16,
                opacity: 0.7,
              }}>
                {section.title}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {section.links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={onClose}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      textDecoration: 'none',
                      color: '#9ab0cc',
                      fontSize: 14,
                      fontWeight: 500,
                      padding: '11px 14px',
                      borderRadius: 10,
                      background: 'transparent',
                      transition: 'all 0.2s',
                      marginLeft: -14,
                      marginRight: -14,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(26,111,255,0.08)'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.color = '#9ab0cc'
                    }}
                  >
                    <span style={{ fontSize: 16 }}>{link.icon}</span>
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div style={{ padding: '0 28px', marginTop: 'auto', paddingTop: 24 }}>
          <Link
            href="/submit"
            onClick={onClose}
            style={{
              display: 'block',
              textAlign: 'center',
              padding: '14px',
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              borderRadius: 12,
              color: '#fff',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(26,111,255,0.25)',
            }}
          >
            🎵 Submit Your Music
          </Link>
        </div>
      </div>
    </>
  )
}
