export type SocialPlatform = 'facebook' | 'tiktok' | 'youtube'

export interface SocialHubPost {
  id: string
  platform: SocialPlatform
  title: string
  caption: string
  thumbnail_url: string
  post_url: string
  is_video: boolean
  stats_label: string
  posted_at: string
  published: boolean
  auto_synced?: boolean
}

export interface SocialHubData {
  facebookPageUrl: string
  resolvedFacebookUrl?: string
  facebookHandle: string
  facebookFeedUrl?: string
  facebookPageId?: string
  facebookAccessToken?: string
  tiktokPageUrl: string
  tiktokHandle: string
  tiktokFeedUrl?: string
  youtubePageUrl: string
  youtubeHandle: string
  youtubeChannelId?: string
  autoSyncEnabled?: boolean
  lastSyncedAt?: string
  posts: SocialHubPost[]
}

export const DEFAULT_SOCIAL_HUB: SocialHubData = {
  facebookPageUrl: 'https://www.facebook.com/share/1KjagMLLZb/?mibextid=wwXIfr',
  resolvedFacebookUrl: 'https://www.facebook.com/people/Zero-Entertainment/61588646466285/',
  facebookHandle: 'Zero Entertainment',
  facebookFeedUrl: '',
  facebookPageId: '',
  facebookAccessToken: '',
  tiktokPageUrl: 'https://www.tiktok.com',
  tiktokHandle: '@zeroentertainment',
  tiktokFeedUrl: '',
  youtubePageUrl: 'https://www.youtube.com',
  youtubeHandle: '@zeroentertainment',
  youtubeChannelId: '',
  autoSyncEnabled: true,
  lastSyncedAt: '',
  posts: [
    {
      id: 'tt-1',
      platform: 'tiktok',
      title: 'Street Interview — Freetown Vibes',
      caption: 'Asking Freetown who is the #1 Salone artist right now! #ZeroEntertainment #SaloneTikTok',
      thumbnail_url: '',
      post_url: 'https://www.tiktok.com',
      is_video: true,
      stats_label: '18.4K views • 2.1K likes',
      posted_at: '1 hour ago',
      published: true,
    },
    {
      id: 'fb-1',
      platform: 'facebook',
      title: 'Sierra Leone Music Awards Highlights',
      caption: 'Huge energy from the Zero Entertainment media team on the red carpet! Watch the full recap.',
      thumbnail_url: '',
      post_url: 'https://www.facebook.com',
      is_video: true,
      stats_label: '1.2K likes • 84 comments',
      posted_at: '2 hours ago',
      published: true,
    },
    {
      id: 'yt-1',
      platform: 'youtube',
      title: 'Zero Entertainment Official Spotlight',
      caption: 'Watch exclusive music videos, interviews, and behind-the-scenes coverage on our YouTube channel.',
      thumbnail_url: '',
      post_url: 'https://www.youtube.com',
      is_video: true,
      stats_label: 'YouTube Video',
      posted_at: 'Recent',
      published: true,
    },
  ],
}
