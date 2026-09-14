'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

type AdminShellProps = {
  children: React.ReactNode
  session: any
  onLogout: () => void | Promise<void>
}

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin', icon: '🏠' },
  {
    id: 'content', label: 'CONTENT', isGroup: true,
    items: [
      { id: 'posts', label: 'News Posts', href: '/admin/posts', icon: '📝' },
      { id: 'music', label: 'Music', href: '/admin/music', icon: '🎵' },
      { id: 'artists', label: 'Artists', href: '/admin/artists', icon: '🎤' },
      { id: 'rankings', label: 'Rankings', href: '/admin/rankings', icon: '🏆' },
    ]
  },
  {
    id: 'business', label: 'BUSINESS', isGroup: true,
    items: [
      { id: 'commercial', label: 'Commercial Ads', href: '/admin/commercial', icon: '💼' },
      { id: 'beats', label: 'Beats', href: '/admin/beats', icon: '🎹' },
    ]
  },
]

export default function AdminShell({ children, session, onLogout }: AdminShellProps) {
  const pathname = usePathname()
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname === href || pathname.startsWith(href + '/')
  }

  const NavLink = ({ item }: { item: { id: string; label: string; href: string; icon: string } }) => {
    const active = isActive(item.href)
    return (
      <Link
        key={item.id}
        href={item.href}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px', borderRadius: 12, textDecoration: 'none',
          color: active ? '#fff' : '#9db4d8',
          background: active ? 'rgba(26,111,255,0.18)' : 'transparent',
          border: active ? '1px solid rgba(26,111,255,0.25)' : '1px solid transparent',
          fontWeight: active ? 700 : 500, fontSize: 13,
          transition: 'all 0.15s',
        }}
      >
        <span style={{ fontSize: 16 }}>{item.icon}</span>
        <span>{item.label}</span>
        {active && (
          <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#1a6fff' }} />
        )}
      </Link>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#050d1a', color: '#fff', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: 260, background: '#061022', borderRight: '1px solid rgba(255,255,255,0.06)',
        padding: '24px 16px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh', overflowY: 'auto',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32, padding: '0 6px' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
            display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 900, fontSize: 18,
          }}>Z</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: '#fff' }}>ZERO CMS</div>
            <div style={{ fontSize: 10, color: '#4a6a8a', letterSpacing: 1 }}>Content Control</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Dashboard direct link */}
          <NavLink item={{ id: 'dashboard', label: 'Dashboard', href: '/admin', icon: '🏠' }} />

          {/* Groups */}
          {ADMIN_NAV.filter(n => (n as any).isGroup).map((group: any) => (
            <div key={group.id} style={{ marginTop: 20 }}>
              <div style={{
                fontSize: 9, fontWeight: 700, color: '#3a5a7a', letterSpacing: 2,
                padding: '0 14px', marginBottom: 6,
              }}>
                {group.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {group.items.map((item: any) => <NavLink key={item.id} item={item} />)}
              </div>
            </div>
          ))}
        </nav>

        {/* Profile */}
        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              style={{
                width: '100%', background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12,
                padding: '12px 14px', cursor: 'pointer', color: '#fff',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#1a6fff,#0a3d9e)',
                display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0,
              }}>
                {session?.user?.email?.charAt(0).toUpperCase() ?? 'A'}
              </div>
              <div style={{ textAlign: 'left', flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {session?.user?.email ?? 'Admin'}
                </div>
                <div style={{ fontSize: 10, color: '#4a6a8a' }}>Administrator</div>
              </div>
              <span style={{ color: '#4a6a8a', fontSize: 10 }}>▾</span>
            </button>

            {isProfileOpen && (
              <div style={{
                position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 8,
                background: '#0a1628', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, padding: 12, zIndex: 100,
                boxShadow: '0 -8px 32px rgba(0,0,0,0.5)',
              }}>
                <div style={{ fontSize: 10, color: '#4a6a8a', marginBottom: 10, letterSpacing: 1 }}>SIGNED IN AS</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', marginBottom: 12, wordBreak: 'break-all' }}>
                  {session?.user?.email ?? 'Admin user'}
                </div>
                <button
                  onClick={onLogout}
                  style={{
                    width: '100%', border: '1px solid rgba(255,96,96,0.3)',
                    borderRadius: 8, background: 'rgba(255,96,96,0.12)',
                    color: '#ff8080', padding: '9px 0', fontWeight: 700,
                    cursor: 'pointer', fontSize: 12,
                  }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px', height: 64,
          background: '#061022', borderBottom: '1px solid rgba(255,255,255,0.06)',
          flexShrink: 0,
        }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#9db4d8' }}>
            {pathname === '/admin' ? 'Dashboard' :
              pathname.includes('/artists') ? 'Artists' :
              pathname.includes('/music') || pathname.includes('/songs') ? 'Music' :
              pathname.includes('/rankings') ? 'Rankings' :
              pathname.includes('/posts') ? 'News Posts' :
              pathname.includes('/beats') ? 'Beats' :
              pathname.includes('/commercial') ? 'Commercial Ads' : 'Admin'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/admin/music" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
              border: 'none',
              color: '#fff', padding: '8px 14px', borderRadius: 10,
              textDecoration: 'none', fontWeight: 700, fontSize: 12,
            }}>
              + Post Music
            </Link>
            <Link href="/admin/posts/create" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(26,111,255,0.15)',
              border: '1px solid rgba(26,111,255,0.3)',
              color: '#7ab0ff', padding: '8px 14px', borderRadius: 10,
              textDecoration: 'none', fontWeight: 600, fontSize: 12,
            }}>
              + New Post
            </Link>
            <Link href="/" target="_blank" style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#6a8aaa', padding: '8px 14px', borderRadius: 10,
              textDecoration: 'none', fontWeight: 600, fontSize: 12,
            }}>
              View Site ↗
            </Link>
          </div>
        </header>

        <main style={{ flex: 1, overflow: 'auto', padding: '32px' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
