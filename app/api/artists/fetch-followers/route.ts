import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import { readAllArtistSocials, sanitizeArtistSocialLinks } from '../../../lib/artistSocials'
import type { ArtistSocialLinks, SocialPlatformKey } from '../../../lib/artistTypes'

export const dynamic = 'force-dynamic'

export interface PlatformFollowerResult {
  platform: SocialPlatformKey
  label: string
  url: string
  followers: number | null
  status: 'fetched' | 'manual_needed' | 'error'
  note?: string
}

const LABELS: Record<SocialPlatformKey, string> = {
  facebook: 'Facebook',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  instagram: 'Instagram',
}

function parseCompactNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '').replace(/\s+/g, '').toUpperCase()
  const match = cleaned.match(/^(\d+(?:\.\d+)?)([KMB])?$/)
  if (!match) return null
  const num = Number(match[1])
  if (!Number.isFinite(num)) return null
  const suffix = match[2]
  if (suffix === 'K') return Math.round(num * 1_000)
  if (suffix === 'M') return Math.round(num * 1_000_000)
  if (suffix === 'B') return Math.round(num * 1_000_000_000)
  return Math.round(num)
}

function matchFirstCount(html: string, patterns: RegExp[]): number | null {
  for (const regex of patterns) {
    const match = html.match(regex)
    if (match?.[1]) {
      const parsed = parseCompactNumber(match[1])
      if (parsed !== null && parsed >= 0) return parsed
    }
  }
  return null
}

async function fetchHtml(url: string): Promise<string | null> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 7000)
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      cache: 'no-store',
    })
    clearTimeout(timer)
    if (!res.ok) return null
    return await res.text()
  } catch {
    return null
  }
}

async function fetchPlatformFollowers(
  platform: SocialPlatformKey,
  url: string
): Promise<PlatformFollowerResult> {
  const label = LABELS[platform]

  const html = await fetchHtml(url)
  if (!html) {
    return {
      platform,
      label,
      url,
      followers: null,
      status: 'manual_needed',
      note: `${label} blocked automated lookup; enter follower count to include in total.`,
    }
  }

  if (platform === 'youtube') {
    const count = matchFirstCount(html, [
      /"subscriberCountText"\s*:\s*\{\s*"(?:accessibility"\s*:\s*\{[^}]*\},\s*)?"simpleText"\s*:\s*"([\d.,]+\s*[KMB]?)\s+subscriber/i,
      /"subscriberCount"\s*:\s*"?(\d+)"?/i,
      /"label"\s*:\s*"([\d.,]+\s*[KMB]?)\s+subscribers?"/i,
      /([\d.,]+\s*[KMB]?)\s+subscribers/i,
    ])
    if (count !== null) {
      return { platform, label, url, followers: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      followers: null,
      status: 'manual_needed',
      note: 'Subscriber count not exposed on this YouTube page; enter manually.',
    }
  }

  if (platform === 'tiktok') {
    const count = matchFirstCount(html, [
      /"followerCount"\s*:\s*(\d+)/i,
      /"fans"\s*:\s*(\d+)/i,
      /content="[^"]*?([\d.,]+\s*[KMB]?)\s+Followers/i,
      /([\d.,]+\s*[KMB]?)\s+Followers/i,
    ])
    if (count !== null) {
      return { platform, label, url, followers: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      followers: null,
      status: 'manual_needed',
      note: 'TikTok follower count not exposed in HTML; enter manually.',
    }
  }

  if (platform === 'instagram') {
    const count = matchFirstCount(html, [
      /property="og:description"\s+content="([\d.,]+\s*[KMB]?)\s+Followers/i,
      /content="([\d.,]+\s*[KMB]?)\s+Followers[^"]*"\s+property="og:description"/i,
      /"edge_followed_by"\s*:\s*\{\s*"count"\s*:\s*(\d+)/i,
      /"follower_count"\s*:\s*(\d+)/i,
      /([\d.,]+\s*[KMB]?)\s+Followers/i,
    ])
    if (count !== null) {
      return { platform, label, url, followers: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      followers: null,
      status: 'manual_needed',
      note: 'Instagram limits unauthenticated lookups; enter follower count manually.',
    }
  }

  // Facebook
  const count = matchFirstCount(html, [
    /"follower_count"\s*:\s*(\d+)/i,
    /"followers_count"\s*:\s*(\d+)/i,
    /content="[^"]*?([\d.,]+\s*[KMB]?)\s+followers/i,
    /content="[^"]*?([\d.,]+\s*[KMB]?)\s+likes/i,
    /([\d.,]+\s*[KMB]?)\s+followers/i,
    /([\d.,]+\s*[KMB]?)\s+likes/i,
  ])
  if (count !== null) {
    return { platform, label, url, followers: count, status: 'fetched' }
  }
  return {
    platform,
    label,
    url,
    followers: null,
    status: 'manual_needed',
    note: 'Facebook requires login for some pages; enter follower count manually.',
  }
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()

  let links: ArtistSocialLinks = sanitizeArtistSocialLinks(body?.social_links)
  if (body?.artistId && Object.keys(links).length === 0) {
    const all = await readAllArtistSocials()
    links = all[body.artistId]?.social_links || {}
  }

  const entries = Object.entries(links).filter(([, u]) => Boolean(u)) as [
    SocialPlatformKey,
    string,
  ][]

  if (entries.length === 0) {
    return NextResponse.json({
      breakdown: [],
      autoTotal: 0,
      message: 'No social media URLs provided yet.',
    })
  }

  const breakdown = await Promise.all(
    entries.map(([platform, url]) => fetchPlatformFollowers(platform, url))
  )
  const autoTotal = breakdown.reduce((sum, item) => sum + (item.followers || 0), 0)

  return NextResponse.json({
    breakdown,
    autoTotal,
  })
}
