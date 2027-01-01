'use client'

import { useState, useEffect } from 'react'

interface Article {
  id: string
  title: string
  category?: string
}

export default function NewsTicker() {
  const [articles, setArticles] = useState<Article[]>([])

  useEffect(() => {
    fetch('/api/articles?limit=10')
      .then(r => (r.ok ? r.json() : null))
      .then(payload => {
        const list = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : []
        setArticles(list)
      })
      .catch(() => { })
  }, [])

  if (articles.length === 0) return null

  const tickerText = articles.map(a => `${a.category ? `[${a.category.toUpperCase()}]` : '📰'} ${a.title}`).join('   •   ')

  return (
    <div style={{
      background: '#1a6fff',
      color: '#fff',
      overflow: 'hidden',
      height: 32,
      display: 'flex',
      alignItems: 'center',
      zIndex: 999,
      position: 'relative',
    }}>
      {/* BREAKING NEWS Label */}
      <div style={{
        padding: '0 16px',
        fontWeight: 800,
        fontSize: 10,
        letterSpacing: 2,
        whiteSpace: 'nowrap',
        background: '#0a3d9e',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}>
        BREAKING
      </div>

      {/* Scrolling Ticker */}
      <div style={{ overflow: 'hidden', flex: 1, position: 'relative' }}>
        <div style={{
          display: 'inline-block',
          whiteSpace: 'nowrap',
          fontSize: 12,
          fontWeight: 500,
          animation: 'ticker-scroll 40s linear infinite',
          paddingLeft: '100%',
        }}>
          {tickerText}
        </div>
      </div>

      <style>{`
        @keyframes ticker-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  )
}
