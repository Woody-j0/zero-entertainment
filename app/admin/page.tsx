'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ADMIN_THEME, adminFetch, cardStyle } from './_lib/adminClient'

interface DashboardStats {
  articles: number
  songs: number
  artists: number
  rankings: number
  recentArticles: any[]
  maintenanceMode: boolean
  announcementEnabled: boolean
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<DashboardStats>({
    articles: 0,
    songs: 0,
    artists: 0,
    rankings: 0,
    recentArticles: [],
    maintenanceMode: false,
    announcementEnabled: false,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const safeGet = async (url: string) => {
      try {
        return await adminFetch<any>(url)
      } catch {
        return { data: [] }
      }
    }

    const load = async () => {
      const [
        articlesRes,
        songsRes,
        artistsRes,
        rankingsRes,
        settingsRes,
      ] = await Promise.all([
        safeGet('/api/articles'),
        safeGet('/api/songs'),
        safeGet('/api/artists'),
        safeGet('/api/rankings'),
        safeGet('/api/site-settings'),
      ])

      if (cancelled) return

      const articles = Array.isArray(articlesRes?.data) ? articlesRes.data : []
      const songs = Array.isArray(songsRes?.data) ? songsRes.data : []
      const artists = Array.isArray(artistsRes?.data) ? artistsRes.data : []
      const rankings = Array.isArray(rankingsRes?.data) ? rankingsRes.data : []
      const settings = settingsRes?.data || {}

      setStats({
        articles: articles.length,
        songs: songs.length,
        artists: artists.length,
        rankings: rankings.length,
        recentArticles: articles.slice(0, 5),
        maintenanceMode: Boolean(settings.maintenanceMode),
        announcementEnabled: Boolean(settings.announcementEnabled),
      })
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    { label: 'Articles & News', count: stats.articles, href: '/admin/articles', icon: '📰' },
    { label: 'Music & Songs', count: stats.songs, href: '/admin/music', icon: '🎵' },
    { label: 'Artists', count: stats.artists, href: '/admin/artists', icon: '🎤' },
    { label: 'Top Rankings', count: stats.rankings, href: '/admin/rankings', icon: '🏆' },
  ]

  const publicLinks = [
    { label: 'Home', href: '/' },
    { label: 'Trending', href: '/trending' },
    { label: 'News', href: '/news' },
    { label: 'Music', href: '/music' },
    { label: 'Artists', href: '/artists' },
    { label: 'Rankings', href: '/rankings' },
    { label: 'Coverage', href: '/coverage' },
    { label: 'Sports', href: '/sports' },
    { label: 'Events', href: '/events' },
    { label: 'Fashion', href: '/fashion' },
    { label: 'Videos', href: '/videos' },
    { label: 'Services', href: '/services' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ]

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Header */}
      <div
        style={{
          ...cardStyle,
          background: 'linear-gradient(135deg, rgba(26,111,255,0.18), rgba(10,21,38,0.95))',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: 2, color: ADMIN_THEME.primary }}>
            COMMAND CENTER
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: '4px 0 6px' }}>
            Zero Entertainment Control Panel
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: ADMIN_THEME.textMuted }}>
            Post articles, songs, artists, rankings, and control site-wide settings.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link
            href="/admin/articles"
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              background: ADMIN_THEME.primary,
              color: '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            + Post Article
          </Link>
          <Link
            href="/admin/music"
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.08)',
              border: `1px solid ${ADMIN_THEME.border}`,
              color: '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            + Upload Song
          </Link>
          <Link
            href="/admin/settings"
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.08)',
              border: `1px solid ${ADMIN_THEME.border}`,
              color: '#fff',
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            🎛️ Site Settings
          </Link>
        </div>
      </div>

      {/* Site Status Bar */}
      <div
        style={{
          ...cardStyle,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', fontSize: 13 }}>
          <span>
            Site Status:{' '}
            <strong style={{ color: stats.maintenanceMode ? ADMIN_THEME.warning : ADMIN_THEME.success }}>
              {stats.maintenanceMode ? 'Maintenance Mode ON' : 'Live & Online'}
            </strong>
          </span>
          <span>
            Announcement Banner:{' '}
            <strong style={{ color: stats.announcementEnabled ? ADMIN_THEME.primary : ADMIN_THEME.textMuted }}>
              {stats.announcementEnabled ? 'Active' : 'Off'}
            </strong>
          </span>
        </div>
        <Link
          href="/admin/settings"
          style={{ color: '#9ec0ff', fontSize: 13, fontWeight: 700, textDecoration: 'none' }}
        >
          Configure Website Controls →
        </Link>
      </div>

      {/* KPI Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 14,
        }}
      >
        {cards.map(c => (
          <Link
            key={c.label}
            href={c.href}
            style={{
              ...cardStyle,
              textDecoration: 'none',
              color: 'inherit',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 12.5, color: ADMIN_THEME.textMuted, fontWeight: 600 }}>{c.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                {loading ? '—' : c.count}
              </div>
            </div>
            <div style={{ fontSize: 28 }}>{c.icon}</div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 18 }}>
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Recent Articles</h2>
            <Link href="/admin/articles" style={{ fontSize: 12.5, color: '#8ab4ff', textDecoration: 'none' }}>
              Manage All →
            </Link>
          </div>
          {stats.recentArticles.length === 0 ? (
            <p style={{ fontSize: 13, color: ADMIN_THEME.textMuted, margin: 0 }}>
              No articles loaded yet. Connect Supabase or post your first article.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {stats.recentArticles.map((a: any) => (
                <div
                  key={a.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#061020',
                    border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {a.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: ADMIN_THEME.textMuted }}>
                      {a.category || 'NEWS'} • {a.author || 'Zero Entertainment'}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: a.published ? 'rgba(16,185,129,0.16)' : 'rgba(245,158,11,0.16)',
                      color: a.published ? '#6ee7b7' : '#fcd34d',
                      flexShrink: 0,
                    }}
                  >
                    {a.published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Site Pages */}
      <div style={cardStyle}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 12px' }}>Live Website Pages</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {publicLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              target="_blank"
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                background: '#061020',
                border: `1px solid ${ADMIN_THEME.borderSubtle}`,
                color: '#b8d2f8',
                fontSize: 12.5,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              {link.label} ↗
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
