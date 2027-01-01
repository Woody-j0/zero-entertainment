import fs from 'fs/promises'
import path from 'path'
import { AboutContent, DEFAULT_ABOUT_CONTENT } from './aboutTypes'

const ABOUT_PATH = path.join(process.cwd(), 'data', 'about-content.json')
let memoryAbout: AboutContent = DEFAULT_ABOUT_CONTENT

export async function readAboutContent(): Promise<AboutContent> {
  try {
    const raw = await fs.readFile(ABOUT_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_ABOUT_CONTENT,
      ...parsed,
      stats: Array.isArray(parsed.stats) ? parsed.stats : DEFAULT_ABOUT_CONTENT.stats,
      values: Array.isArray(parsed.values) ? parsed.values : DEFAULT_ABOUT_CONTENT.values,
      team: Array.isArray(parsed.team) ? parsed.team : DEFAULT_ABOUT_CONTENT.team,
    }
  } catch {
    return memoryAbout
  }
}

export async function saveAboutContent(content: AboutContent): Promise<AboutContent> {
  memoryAbout = content
  try {
    await fs.mkdir(path.dirname(ABOUT_PATH), { recursive: true })
    await fs.writeFile(ABOUT_PATH, JSON.stringify(content, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return content
}
