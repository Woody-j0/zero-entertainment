import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_FOOTBALL_HUB, type FootballHubData } from './footballTypes'

const FOOTBALL_PATH = path.join(process.cwd(), 'data', 'football-hub.json')
let memoryFootball: FootballHubData = DEFAULT_FOOTBALL_HUB

export async function readFootballHub(): Promise<FootballHubData> {
  try {
    const raw = await fs.readFile(FOOTBALL_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      nationalTeam: parsed.nationalTeam || DEFAULT_FOOTBALL_HUB.nationalTeam,
      clubs: Array.isArray(parsed.clubs) && parsed.clubs.length > 0
        ? parsed.clubs
        : DEFAULT_FOOTBALL_HUB.clubs,
    }
  } catch {
    return memoryFootball
  }
}

export async function saveFootballHub(data: FootballHubData): Promise<FootballHubData> {
  memoryFootball = data
  try {
    await fs.mkdir(path.dirname(FOOTBALL_PATH), { recursive: true })
    await fs.writeFile(FOOTBALL_PATH, JSON.stringify(data, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return data
}
