export interface ArtistSocialLinks {
  facebook?: string
  tiktok?: string
  youtube?: string
  instagram?: string
}

export interface ArtistSocialFollowers {
  facebook?: number
  tiktok?: number
  youtube?: number
  instagram?: number
}

export type SocialPlatformKey = keyof ArtistSocialLinks

export const ARTIST_SOCIAL_PLATFORMS: {
  key: SocialPlatformKey
  label: string
  shortLabel: string
  color: string
  icon: string
  placeholder: string
}[] = [
  {
    key: 'facebook',
    label: 'Facebook',
    shortLabel: 'FB',
    color: '#1877F2',
    icon: '📘',
    placeholder: 'https://www.facebook.com/artistpage',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TT',
    color: '#FF0050',
    icon: '🎵',
    placeholder: 'https://www.tiktok.com/@artisthandle',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    shortLabel: 'YT',
    color: '#FF0000',
    icon: '▶️',
    placeholder: 'https://www.youtube.com/@artistchannel',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    shortLabel: 'IG',
    color: '#E1306C',
    icon: '📸',
    placeholder: 'https://www.instagram.com/artisthandle',
  },
]

export const ARTIST_GENRES = [
  'AFROBEATS',
  'AFROSOUNDS',
  'AFRO-RUDENESS',
  'AFRO-FUSION',
  'SOCA',
  'BUBU',
  'AFRO-POP',
  'HIP-HOP',
  'R&B',
  'DANCEHALL',
  'REGGAE',
  'AMAPIANO',
  'GOSPEL',
  'POP',
]

export function normalizeArtistGenre(value?: string | null): string {
  return (value || '').trim().toUpperCase().replace(/\s+/g, '-')
}

export function sumArtistFollowers(followers?: ArtistSocialFollowers | null): number {
  if (!followers) return 0
  return (
    (Number(followers.facebook) || 0) +
    (Number(followers.tiktok) || 0) +
    (Number(followers.youtube) || 0) +
    (Number(followers.instagram) || 0)
  )
}
