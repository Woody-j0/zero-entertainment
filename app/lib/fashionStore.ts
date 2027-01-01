import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_FASHION_HUB, type FashionHubData } from './fashionTypes'

const FASHION_PATH = path.join(process.cwd(), 'data', 'fashion-hub.json')
let memoryFashion: FashionHubData = DEFAULT_FASHION_HUB

export async function readFashionHub(): Promise<FashionHubData> {
  try {
    const raw = await fs.readFile(FASHION_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      designers: Array.isArray(parsed.designers) ? parsed.designers : DEFAULT_FASHION_HUB.designers,
      styleRatings: Array.isArray(parsed.styleRatings) ? parsed.styleRatings : DEFAULT_FASHION_HUB.styleRatings,
      ambassadors: Array.isArray(parsed.ambassadors) ? parsed.ambassadors : DEFAULT_FASHION_HUB.ambassadors,
      top10: Array.isArray(parsed.top10) ? parsed.top10 : DEFAULT_FASHION_HUB.top10,
    }
  } catch {
    return memoryFashion
  }
}

export async function saveFashionHub(data: FashionHubData): Promise<FashionHubData> {
  memoryFashion = data
  try {
    await fs.mkdir(path.dirname(FASHION_PATH), { recursive: true })
    await fs.writeFile(FASHION_PATH, JSON.stringify(data, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return data
}
