import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { requireStaffUser } from '../../lib/authServer'

export const dynamic = 'force-dynamic'

export interface SiteSettings {
  siteName: string
  tagline: string
  announcementEnabled: boolean
  announcementText: string
  announcementLink: string
  maintenanceMode: boolean
  maintenanceMessage: string
  heroBadge: string
  heroSubtitle: string
  contactEmail: string
  contactPhone: string
  location: string
  instagramUrl: string
  facebookUrl: string
  youtubeUrl: string
  tiktokUrl: string
  sections: {
    trending: boolean
    music: boolean
    videos: boolean
    rankings: boolean
    news: boolean
    coverage: boolean
    sports: boolean
    events: boolean
    fashion: boolean
    services: boolean
    about: boolean
    contact: boolean
    artists: boolean
  }
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'ZERO ENTERTAINMENT',
  tagline: "Sierra Leone's #1 Entertainment Hub",
  announcementEnabled: false,
  announcementText: 'Welcome to Zero Entertainment — Stream the latest Salone hits now!',
  announcementLink: '/music',
  maintenanceMode: false,
  maintenanceMessage:
    'Zero Entertainment is currently undergoing scheduled maintenance. We will be back shortly!',
  heroBadge: "SIERRA LEONE'S #1 ENTERTAINMENT HUB",
  heroSubtitle:
    'Your ultimate destination for Sierra Leone music, trending entertainment news, artist profiles, beat store, and cultural events.',
  contactEmail: 'info@zeroentertainment.sl',
  contactPhone: '+232 78 659 487',
  location: 'Freetown, Sierra Leone',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://www.facebook.com/share/1KjagMLLZb/?mibextid=wwXIfr',
  youtubeUrl: 'https://youtube.com',
  tiktokUrl: 'https://tiktok.com',
  sections: {
    trending: true,
    music: true,
    videos: true,
    rankings: true,
    news: true,
    coverage: true,
    sports: true,
    events: true,
    fashion: true,
    services: true,
    about: true,
    contact: true,
    artists: true,
  },
}

const SETTINGS_PATH = path.join(process.cwd(), 'data', 'site-settings.json')
let memorySettings: SiteSettings = { ...DEFAULT_SITE_SETTINGS }

export async function readSiteSettings(): Promise<SiteSettings> {
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...parsed,
      sections: {
        ...DEFAULT_SITE_SETTINGS.sections,
        ...(parsed.sections || {}),
      },
    }
  } catch {
    return memorySettings
  }
}

export async function GET() {
  const settings = await readSiteSettings()
  return NextResponse.json({ data: settings })
}

export async function PUT(req: Request) {
  await requireStaffUser(req)
  const body = await req.json()
  const current = await readSiteSettings()

  const updated: SiteSettings = {
    ...current,
    ...body,
    sections: {
      ...current.sections,
      ...(body.sections || {}),
    },
  }

  memorySettings = updated

  try {
    await fs.mkdir(path.dirname(SETTINGS_PATH), { recursive: true })
    await fs.writeFile(SETTINGS_PATH, JSON.stringify(updated, null, 2), 'utf8')
  } catch {
    // Fallback to in-memory if filesystem is read-only
  }

  return NextResponse.json({ data: updated, success: true })
}
