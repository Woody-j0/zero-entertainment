import fs from 'fs/promises'
import path from 'path'

export interface RankingExtra {
  song_title?: string
  cover_url?: string
}

const EXTRAS_PATH = path.join(process.cwd(), 'data', 'ranking-extras.json')
let memoryExtras: Record<string, RankingExtra> = {}

export async function readAllRankingExtras(): Promise<Record<string, RankingExtra>> {
  try {
    const raw = await fs.readFile(EXTRAS_PATH, 'utf8')
    return { ...memoryExtras, ...JSON.parse(raw) }
  } catch {
    return memoryExtras
  }
}

export async function saveRankingExtra(rankingId: string, extra: RankingExtra): Promise<void> {
  if (!rankingId) return
  const clean: RankingExtra = {
    song_title: extra.song_title?.trim() || undefined,
    cover_url: extra.cover_url?.trim() || undefined,
  }
  memoryExtras[rankingId] = clean
  try {
    const current = await readAllRankingExtras()
    current[rankingId] = clean
    await fs.mkdir(path.dirname(EXTRAS_PATH), { recursive: true })
    await fs.writeFile(EXTRAS_PATH, JSON.stringify(current, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}
