'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SideNav from './SideNav'

const NAV_LINKS = [
  { name: 'Music', href: '/music' },
  { name: 'Videos', href: '/videos' },
  { name: 'Rankings', href: '/rankings' },
  { name: 'Beats', href: '/beats' },
  { name: 'News', href: '/news' },
  { name: 'Sports', href: '/sports' },
  { name: 'Shop', href: '/shop' },
  { name: 'Advertise', href: '/advertise' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [sideNavOpen, setSideNavOpen] = useState(false)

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
              <img
                src="/zero-entertainment-logo.svg"
                alt="Zero Entertainment logo"
                width={40}
                height={40}
                style={{ display: 'block', borderRadius: 10 }}
              />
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
          </div>

          {/* Center: Desktop Nav Links */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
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
            <Link href="/admin" style={{
              padding: '7px 16px',
              background: 'transparent',
              border: '1px solid rgba(26,111,255,0.4)',
              borderRadius: 8,
              color: '#9ab0cc',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}>
              Admin
            </Link>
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
