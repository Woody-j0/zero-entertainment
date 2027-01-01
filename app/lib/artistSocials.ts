import fs from 'fs/promises'
import path from 'path'
import type { ArtistSocialFollowers, ArtistSocialLinks, SocialPlatformKey } from './artistTypes'

export interface ArtistSocialData {
  social_links: ArtistSocialLinks
  social_followers: ArtistSocialFollowers
  updated_at?: string
}

const SOCIALS_PATH = path.join(process.cwd(), 'data', 'artist-socials.json')
let memorySocials: Record<string, ArtistSocialData> = {}

const KEYS: SocialPlatformKey[] = ['facebook', 'tiktok', 'youtube', 'instagram']

export function sanitizeArtistSocialLinks(input: any): ArtistSocialLinks {
  if (!input || typeof input !== 'object') return {}
  const out: ArtistSocialLinks = {}
  for (const k of KEYS) {
    const val = typeof input[k] === 'string' ? input[k].trim() : ''
    if (val) out[k] = val
  }
  return out
}

export function sanitizeArtistSocialFollowers(input: any): ArtistSocialFollowers {
  if (!input || typeof input !== 'object') return {}
  const out: ArtistSocialFollowers = {}
  for (const k of KEYS) {
    const num = Number(input[k])
    if (Number.isFinite(num) && num >= 0) {
      out[k] = Math.round(num)
    }
  }
  return out
}

export async function readAllArtistSocials(): Promise<Record<string, ArtistSocialData>> {
  try {
    const raw = await fs.readFile(SOCIALS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      memorySocials = { ...memorySocials, ...parsed }
      return memorySocials
    }
  } catch {
    // Fallback to memory
  }
  return memorySocials
}

export async function saveArtistSocials(
  artistId: string,
  links: ArtistSocialLinks,
  followers: ArtistSocialFollowers
): Promise<ArtistSocialData> {
  const entry: ArtistSocialData = {
    social_links: sanitizeArtistSocialLinks(links),
    social_followers: sanitizeArtistSocialFollowers(followers),
    updated_at: new Date().toISOString(),
  }
  memorySocials[artistId] = entry
  try {
    const current = await readAllArtistSocials()
    current[artistId] = entry
    await fs.mkdir(path.dirname(SOCIALS_PATH), { recursive: true })
    await fs.writeFile(SOCIALS_PATH, JSON.stringify(current, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return entry
}
