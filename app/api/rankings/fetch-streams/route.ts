import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../../lib/authServer'
import { supabaseServer } from '../../../lib/supabaseServer'
import {
  readAllSongLinks,
  sanitizeStreamingLinks,
  type StreamingLinks,
} from '../../../lib/songStreamingLinks'

export const dynamic = 'force-dynamic'

export interface PlatformStreamResult {
  platform: keyof StreamingLinks
  label: string
  url: string
  streams: number | null
  status: 'fetched' | 'manual_needed' | 'error'
  note?: string
}

const PLATFORM_LABELS: Record<keyof StreamingLinks, string> = {
  spotify: 'Spotify',
  apple_music: 'Apple Music',
  audiomack: 'Audiomack',
  youtube_music: 'YouTube / YT Music',
  boomplay: 'Boomplay',
  soundcloud: 'SoundCloud',
}

function parseCompactNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '').toUpperCase()
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*([KMB])?$/)
  if (!match) return null
  const num = Number(match[1])
  if (!Number.isFinite(num)) return null
  const suffix = match[2]
  if (suffix === 'K') return Math.round(num * 1_000)
  if (suffix === 'M') return Math.round(num * 1_000_000)
  if (suffix === 'B') return Math.round(num * 1_000_000_000)
  return Math.round(num)
}

function matchFirstNumber(html: string, patterns: RegExp[]): number | null {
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

function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.replace('/', '').split('/')[0] || null
    }
    const v = parsed.searchParams.get('v')
    if (v) return v
    const parts = parsed.pathname.split('/').filter(Boolean)
    const idx = parts.findIndex((p) => p === 'shorts' || p === 'embed')
    if (idx >= 0 && parts[idx + 1]) return parts[idx + 1]
    return null
  } catch {
    return null
  }
}

function extractSpotifyTrackId(url: string): string | null {
  try {
    const parsed = new URL(url)
    const parts = parsed.pathname.split('/').filter(Boolean)
    const idx = parts.findIndex((p) => p === 'track' || p === 'album')
    if (idx >= 0 && parts[idx + 1]) return parts[idx + 1]
    return null
  } catch {
    return null
  }
}

async function fetchPlatformStreams(
  platform: keyof StreamingLinks,
  url: string
): Promise<PlatformStreamResult> {
  const label = PLATFORM_LABELS[platform]

  if (platform === 'youtube_music') {
    const videoId = extractYouTubeVideoId(url)
    const targetUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : url
    const html = await fetchHtml(targetUrl)
    if (!html) {
      return { platform, label, url, streams: null, status: 'error', note: 'Could not reach YouTube.' }
    }
    const count = matchFirstNumber(html, [
      /"viewCount"\s*:\s*"(\d+)"/,
      /itemprop="interactionCount"\s+content="(\d+)"/i,
      /"simpleText"\s*:\s*"([\d,.]+\s*[KMB]?)\s+views"/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      streams: null,
      status: 'manual_needed',
      note: 'View count not found on YouTube page; enter manually.',
    }
  }

  if (platform === 'soundcloud') {
    const html = await fetchHtml(url)
    if (!html) {
      return { platform, label, url, streams: null, status: 'error', note: 'Could not reach SoundCloud.' }
    }
    const count = matchFirstNumber(html, [
      /"playback_count"\s*:\s*(\d+)/,
      /playback_count&quot;\s*:\s*(\d+)/,
      /"interactionCount"\s*:\s*(\d+)/,
      /([\d,.]+\s*[KMB]?)\s+plays/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      streams: null,
      status: 'manual_needed',
      note: 'Play count not exposed in SoundCloud HTML; enter manually.',
    }
  }

  if (platform === 'audiomack') {
    const html = await fetchHtml(url)
    if (!html) {
      return {
        platform,
        label,
        url,
        streams: null,
        status: 'manual_needed',
        note: 'Audiomack blocked automated fetch; enter plays manually.',
      }
    }
    const count = matchFirstNumber(html, [
      /"plays"\s*:\s*(\d+)/,
      /"play_count"\s*:\s*(\d+)/,
      /"streaming_count"\s*:\s*(\d+)/,
      /"total_plays"\s*:\s*(\d+)/,
      /"plays"\s*:\s*"([\d,.]+\s*[KMB]?)"/i,
      /([\d,.]+\s*[KMB]?)\s+Total\s+Plays/i,
      /([\d,.]+\s*[KMB]?)\s+Plays/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      streams: null,
      status: 'manual_needed',
      note: 'Audiomack plays not exposed in public HTML; enter manually.',
    }
  }

  if (platform === 'boomplay') {
    const html = await fetchHtml(url)
    if (!html) {
      return {
        platform,
        label,
        url,
        streams: null,
        status: 'manual_needed',
        note: 'Boomplay blocked automated fetch; enter plays manually.',
      }
    }
    const count = matchFirstNumber(html, [
      /"playCount"\s*:\s*(\d+)/,
      /"listenCount"\s*:\s*(\d+)/,
      /"play_num"\s*:\s*(\d+)/,
      /"plays"\s*:\s*(\d+)/,
      /"playCount"\s*:\s*"([\d,.]+\s*[KMB]?)"/i,
      /([\d,.]+\s*[KMB]?)\s+Plays/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      streams: null,
      status: 'manual_needed',
      note: 'Boomplay plays not exposed in public HTML; enter manually.',
    }
  }

  if (platform === 'spotify') {
    const html = await fetchHtml(url)
    const trackId = extractSpotifyTrackId(url)
    const embedHtml =
      !html && trackId ? await fetchHtml(`https://open.spotify.com/embed/track/${trackId}`) : null
    const combined = html || embedHtml
    if (!combined) {
      return {
        platform,
        label,
        url,
        streams: null,
        status: 'manual_needed',
        note: 'Could not reach Spotify page; enter stream count manually.',
      }
    }
    const count = matchFirstNumber(combined, [
      /"playcount"\s*:\s*"?(\d+)"?/i,
      /"playCount"\s*:\s*"?(\d+)"?/i,
      /"streamCount"\s*:\s*"?(\d+)"?/i,
      /itemprop="interactionCount"\s+content="(\d+)"/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
    return {
      platform,
      label,
      url,
      streams: null,
      status: 'manual_needed',
      note: 'Spotify does not expose stream counts in public HTML; enter plays manually.',
    }
  }

  // Apple Music
  const html = await fetchHtml(url)
  if (html) {
    const count = matchFirstNumber(html, [
      /"playCount"\s*:\s*"?(\d+)"?/i,
      /"streamCount"\s*:\s*"?(\d+)"?/i,
      /itemprop="interactionCount"\s+content="(\d+)"/i,
    ])
    if (count !== null) {
      return { platform, label, url, streams: count, status: 'fetched' }
    }
  }
  return {
    platform,
    label,
    url,
    streams: null,
    status: 'manual_needed',
    note: 'Apple Music does not expose public stream counts; enter plays manually if known.',
  }
}

export async function POST(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()

  let links: StreamingLinks = sanitizeStreamingLinks(body?.streaming_links)

  if (body?.songId && Object.keys(links).length === 0) {
    const { data } = await supabaseServer
      .from('songs')
      .select('streaming_links')
      .eq('id', body.songId)
      .single()
    const localLinks = await readAllSongLinks()
    const dbLinks = sanitizeStreamingLinks(data?.streaming_links)
    links = Object.keys(dbLinks).length > 0 ? dbLinks : localLinks[body.songId] || {}
  }

  const entries = Object.entries(links).filter(([, u]) => Boolean(u)) as [
    keyof StreamingLinks,
    string,
  ][]

  if (entries.length === 0) {
    return NextResponse.json({
      breakdown: [],
      autoTotal: 0,
      message: 'This track has no streaming links attached yet.',
    })
  }

  const breakdown = await Promise.all(
    entries.map(([platform, url]) => fetchPlatformStreams(platform, url))
  )

  const autoTotal = breakdown.reduce((sum, item) => sum + (item.streams || 0), 0)

  return NextResponse.json({
    breakdown,
    autoTotal,
  })
}
