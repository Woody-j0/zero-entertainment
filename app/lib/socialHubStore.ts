import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_SOCIAL_HUB, type SocialHubData } from './socialHubTypes'

const SOCIAL_PATH = path.join(process.cwd(), 'data', 'social-hub.json')
let memorySocial: SocialHubData = DEFAULT_SOCIAL_HUB

export async function readSocialHub(): Promise<SocialHubData> {
  try {
    const raw = await fs.readFile(SOCIAL_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SOCIAL_HUB,
      ...parsed,
      posts: Array.isArray(parsed.posts) ? parsed.posts : DEFAULT_SOCIAL_HUB.posts,
    }
  } catch {
    return memorySocial
  }
}

export async function saveSocialHub(data: SocialHubData): Promise<SocialHubData> {
  memorySocial = data
  try {
    await fs.mkdir(path.dirname(SOCIAL_PATH), { recursive: true })
    await fs.writeFile(SOCIAL_PATH, JSON.stringify(data, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return data
}
