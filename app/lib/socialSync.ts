import { readSocialHub, saveSocialHub } from './socialHubStore'
import type { SocialHubData, SocialHubPost } from './socialHubTypes'

const SYNC_TTL_MS = 2 * 60 * 1000 // 2 minutes
let lastFetchTimestamp = 0

function decodeXml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

function formatRelativeDate(dateInput?: string | number): string {
  if (!dateInput) return 'Recent'
  const date =
    typeof dateInput === 'number'
      ? new Date(dateInput > 1e12 ? dateInput : dateInput * 1000)
      : new Date(dateInput)
  if (Number.isNaN(date.getTime())) return 'Recent'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatCompactCount(num?: number): string {
  const n = Number(num) || 0
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

async function resolveYouTubeChannelId(urlOrId?: string): Promise<string | null> {
  const val = String(urlOrId || '').trim()
  if (!val) return null
  if (/^UC[A-Za-z0-9_-]{20,}$/.test(val)) return val

  const channelMatch = val.match(/youtube\.com\/channel\/(UC[A-Za-z0-9_-]{20,})/)
  if (channelMatch?.[1]) return channelMatch[1]

  if (val.includes('youtube.com')) {
    try {
      const res = await fetch(val, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(5000),
      })
      if (res.ok) {
        const html = await res.text()
        const idMatch =
          html.match(/"externalId":"(UC[A-Za-z0-9_-]{20,})"/) ||
          html.match(/channel_id=(UC[A-Za-z0-9_-]{20,})/)
        if (idMatch?.[1]) return idMatch[1]
      }
    } catch {
      // Ignore resolution timeout/error
    }
  }
  return null
}

async function fetchYouTubeFeed(channelUrlOrId: string): Promise<SocialHubPost[]> {
  const channelId = await resolveYouTubeChannelId(channelUrlOrId)
  if (!channelId) return []

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`
  try {
    const res = await fetch(feedUrl, { signal: AbortSignal.timeout(6000) })
    if (!res.ok) return []
    const xml = await res.text()

    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || []
    return entries.slice(0, 12).map((entry, idx) => {
      const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] || ''
      const title = decodeXml(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || 'YouTube Video')
      const published = entry.match(/<published>([^<]+)<\/published>/)?.[1]
      const desc = decodeXml(
        entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || ''
      )
      const thumb =
        entry.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1] ||
        (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '')

      return {
        id: `yt-auto-${videoId || idx}`,
        platform: 'youtube',
        title,
        caption: desc.slice(0, 140) || 'Watch the latest upload on Zero Entertainment YouTube.',
        thumbnail_url: thumb,
        post_url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : 'https://www.youtube.com',
        is_video: true,
        stats_label: 'YouTube Video',
        posted_at: formatRelativeDate(published),
        published: true,
        auto_synced: true,
      }
    })
  } catch {
    return []
  }
}

async function fetchTikTokProfileVideos(
  tiktokPageUrl?: string,
  tiktokHandle?: string
): Promise<SocialHubPost[]> {
  const cleanUrl = String(tiktokPageUrl || '').trim()
  const handleFromUrl = cleanUrl.match(/tiktok\.com\/(@[A-Za-z0-9_.-]+)/)?.[1]
  const handle =
    handleFromUrl ||
    (tiktokHandle ? (tiktokHandle.startsWith('@') ? tiktokHandle : `@${tiktokHandle}`) : '')

  if (!handle || handle === '@zeroentertainment' && cleanUrl === 'https://www.tiktok.com') {
    if (!cleanUrl.includes('/@')) return []
  }

  const profileUrl = cleanUrl.includes('/@') ? cleanUrl : `https://www.tiktok.com/${handle}`

  try {
    const res = await fetch(profileUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return []
    const html = await res.text()

    // Try __UNIVERSAL_DATA_FOR_REHYDRATION__ or SIGI_STATE
    const uniMatch = html.match(
      /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
    )
    const sigiMatch = html.match(/<script id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/)

    const items: any[] = []
    if (uniMatch?.[1]) {
      try {
        const parsed = JSON.parse(uniMatch[1])
        const userDetail = parsed?.__DEFAULT_SCOPE__?.['webapp.user-detail']
        const itemList = userDetail?.itemList || parsed?.__DEFAULT_SCOPE__?.['webapp.video-detail']
        if (Array.isArray(itemList)) items.push(...itemList)
      } catch {
        // Ignore parse error
      }
    }

    if (items.length === 0 && sigiMatch?.[1]) {
      try {
        const parsed = JSON.parse(sigiMatch[1])
        const itemModule = parsed?.ItemModule
        if (itemModule && typeof itemModule === 'object') {
          items.push(...Object.values(itemModule))
        }
      } catch {
        // Ignore parse error
      }
    }

    return items.slice(0, 12).map((item: any, idx: number) => {
      const id = String(item.id || idx)
      const authorId = item.author?.uniqueId || item.author || handle.replace('@', '')
      const desc = String(item.desc || 'Zero Entertainment TikTok Video')
      const cover = item.video?.cover || item.video?.originCover || item.video?.dynamicCover || ''
      const views = item.stats?.playCount
      const likes = item.stats?.diggCount

      return {
        id: `tt-auto-${id}`,
        platform: 'tiktok',
        title: desc.slice(0, 72) || 'TikTok Video',
        caption: desc.slice(0, 150),
        thumbnail_url: cover,
        post_url: `https://www.tiktok.com/@${authorId}/video/${id}`,
        is_video: true,
        stats_label:
          views !== undefined
            ? `${formatCompactCount(views)} views • ${formatCompactCount(likes)} likes`
            : 'TikTok Video',
        posted_at: formatRelativeDate(item.createTime),
        published: true,
        auto_synced: true,
      }
    })
  } catch {
    return []
  }
}

async function resolveFacebookShareUrl(facebookPageUrl?: string): Promise<string> {
  const cleanUrl = String(facebookPageUrl || '').trim()
  if (!cleanUrl || !cleanUrl.includes('facebook.com/share/')) return cleanUrl
  try {
    const res = await fetch(cleanUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(5000),
    })
    if (res.url && !res.url.includes('/share/')) {
      return res.url.split('?')[0]
    }
  } catch {
    // Ignore redirect resolution error
  }
  return cleanUrl
}

async function fetchFacebookGraphPosts(
  pageId?: string,
  accessToken?: string
): Promise<SocialHubPost[]> {
  const effectivePageId = process.env.FACEBOOK_PAGE_ID || pageId || ''
  const effectiveToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN || accessToken || ''
  if (!effectivePageId || !effectiveToken) return []

  const fetchPostsForPage = async (id: string, token: string): Promise<SocialHubPost[]> => {
    const url = `https://graph.facebook.com/v19.0/${encodeURIComponent(
      id
    )}/posts?fields=id,message,created_time,full_picture,permalink_url&limit=12&access_token=${encodeURIComponent(
      token
    )}`
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) })
    if (!res.ok) return []
    const json = await res.json()
    const list = Array.isArray(json.data) ? json.data : []
    return list.map((p: any) => ({
      id: `fb-auto-${p.id}`,
      platform: 'facebook',
      title: String(p.message || 'Zero Entertainment Facebook Post').slice(0, 72),
      caption: String(p.message || '').slice(0, 150),
      thumbnail_url: String(p.full_picture || ''),
      post_url: String(p.permalink_url || 'https://www.facebook.com'),
      is_video: Boolean(p.permalink_url?.includes('/videos/') || p.permalink_url?.includes('/reel/')),
      stats_label: 'Facebook Page',
      posted_at: formatRelativeDate(p.created_time),
      published: true,
      auto_synced: true,
    }))
  }

  try {
    const direct = await fetchPostsForPage(effectivePageId, effectiveToken)
    if (direct.length > 0) return direct

    // Fallback: if a User token was provided, resolve Zero Entertainment Page token via /me/accounts
    const acctRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token&access_token=${encodeURIComponent(
        effectiveToken
      )}`,
      { signal: AbortSignal.timeout(6000) }
    )
    if (!acctRes.ok) return []
    const acctJson = await acctRes.json()
    const pages = Array.isArray(acctJson.data) ? acctJson.data : []
    const target =
      pages.find((p: any) => String(p.name || '').toLowerCase().includes('zero')) || pages[0]
    if (target?.id && target?.access_token) {
      return await fetchPostsForPage(target.id, target.access_token)
    }
    return []
  } catch {
    return []
  }
}

async function fetchFacebookPagePosts(
  facebookPageUrl?: string,
  pageId?: string,
  accessToken?: string
): Promise<SocialHubPost[]> {
  const graphPosts = await fetchFacebookGraphPosts(pageId, accessToken)
  if (graphPosts.length > 0) return graphPosts

  const cleanUrl = String(facebookPageUrl || '').trim()
  if (!cleanUrl || cleanUrl === 'https://www.facebook.com' || cleanUrl === 'https://facebook.com') {
    return []
  }

  try {
    const res = await fetch(cleanUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return []
    const html = await res.text()

    // Extract any public post/reel/video permalinks embedded in page JSON
    const urlMatches = Array.from(
      new Set(
        html.match(
          /https:\\\/\\\/www\.facebook\.com\\\/[^"'\s]+?(?:posts|videos|reel)\\\/[A-Za-z0-9._-]+/g
        ) || []
      )
    )

    return urlMatches.slice(0, 10).map((raw, idx) => {
      const postUrl = raw.replace(/\\\//g, '/')
      const isVideo = postUrl.includes('/videos/') || postUrl.includes('/reel/')
      return {
        id: `fb-auto-${idx}-${postUrl.slice(-10)}`,
        platform: 'facebook',
        title: isVideo ? 'Zero Entertainment Facebook Video' : 'Zero Entertainment Facebook Post',
        caption: 'Click to view this post directly on Zero Entertainment Facebook.',
        thumbnail_url: '',
        post_url: postUrl,
        is_video: isVideo,
        stats_label: 'Facebook Page',
        posted_at: 'Recent',
        published: true,
        auto_synced: true,
      }
    })
  } catch {
    return []
  }
}

export async function syncSocialHubFeeds(force = false): Promise<SocialHubData> {
  const current = await readSocialHub()
  if (current.autoSyncEnabled === false && !force) {
    return current
  }

  const now = Date.now()
  if (!force && now - lastFetchTimestamp < SYNC_TTL_MS) {
    return current
  }
  lastFetchTimestamp = now

  const resolvedFb = await resolveFacebookShareUrl(current.facebookPageUrl)

  const fbPageIdFromUrl = resolvedFb.match(/\/(\d{10,})/)?.[1] || current.facebookPageId

  const [ytPosts, ttPosts, fbPosts] = await Promise.all([
    fetchYouTubeFeed(current.youtubeChannelId || current.youtubePageUrl),
    fetchTikTokProfileVideos(current.tiktokPageUrl, current.tiktokHandle),
    fetchFacebookPagePosts(resolvedFb, fbPageIdFromUrl, current.facebookAccessToken),
  ])

  const existingPosts = current.posts || []
  const manualKeep = existingPosts.filter(p => !p.auto_synced)

  const finalYt =
    ytPosts.length > 0
      ? ytPosts
      : existingPosts.filter(p => p.auto_synced && p.platform === 'youtube')
  const finalTt =
    ttPosts.length > 0
      ? ttPosts
      : existingPosts.filter(p => p.auto_synced && p.platform === 'tiktok')
  const finalFb =
    fbPosts.length > 0
      ? fbPosts
      : existingPosts.filter(p => p.auto_synced && p.platform === 'facebook')

  const merged: SocialHubData = {
    ...current,
    resolvedFacebookUrl: resolvedFb || current.facebookPageUrl,
    lastSyncedAt: new Date().toISOString(),
    posts: [...finalYt, ...finalTt, ...finalFb, ...manualKeep],
  }

  await saveSocialHub(merged)
  return merged
}
