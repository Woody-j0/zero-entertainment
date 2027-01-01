import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { supabaseServer } from './supabaseServer'

export interface SportsPostRecord {
  id: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  image_url: string | null
  published: boolean
  created_at: string
  updated_at?: string
}

const SPORTS_PATH = path.join(process.cwd(), 'data', 'sports-posts.json')
let memorySports: SportsPostRecord[] = []

async function readLocalSports(): Promise<SportsPostRecord[]> {
  try {
    const raw = await fs.readFile(SPORTS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : memorySports
  } catch {
    return memorySports
  }
}

async function writeLocalSports(posts: SportsPostRecord[]): Promise<void> {
  memorySports = posts
  try {
    await fs.mkdir(path.dirname(SPORTS_PATH), { recursive: true })
    await fs.writeFile(SPORTS_PATH, JSON.stringify(posts, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function listSportsPosts(category?: string): Promise<SportsPostRecord[]> {
  try {
    let query = supabaseServer
      .from('sports_posts')
      .select('*')
      .order('created_at', { ascending: false })
    if (category && category !== 'ALL') {
      query = query.eq('category', category)
    }
    const { data, error } = await query
    if (!error && data) {
      return data as SportsPostRecord[]
    }
  } catch {
    // Fall back to local JSON
  }

  const local = await readLocalSports()
  if (category && category !== 'ALL') {
    return local.filter(p => (p.category || '').toUpperCase() === category.toUpperCase())
  }
  return local
}

export async function getSportsPostById(id: string): Promise<SportsPostRecord | null> {
  try {
    const { data, error } = await supabaseServer
      .from('sports_posts')
      .select('*')
      .eq('id', id)
      .single()
    if (!error && data) {
      return data as SportsPostRecord
    }
  } catch {
    // Fall back to local JSON
  }

  const local = await readLocalSports()
  return local.find(p => p.id === id) || null
}

export async function createSportsPost(input: Partial<SportsPostRecord>): Promise<SportsPostRecord> {
  const payload = {
    title: String(input.title || ''),
    excerpt: String(input.excerpt || ''),
    content: String(input.content || ''),
    category: String(input.category || 'FOOTBALL').toUpperCase(),
    author: String(input.author || 'Zero Sports'),
    image_url: input.image_url || null,
    published: input.published !== undefined ? Boolean(input.published) : true,
  }

  try {
    const { data, error } = await supabaseServer.from('sports_posts').insert([payload]).select()
    if (!error && data && data.length > 0) {
      return data[0] as SportsPostRecord
    }
  } catch {
    // Fall back to local JSON
  }

  const created: SportsPostRecord = {
    id: crypto.randomUUID(),
    ...payload,
    created_at: new Date().toISOString(),
  }
  const local = await readLocalSports()
  await writeLocalSports([created, ...local])
  return created
}

export async function updateSportsPost(
  id: string,
  updates: Partial<SportsPostRecord>
): Promise<SportsPostRecord | null> {
  try {
    const { data, error } = await supabaseServer
      .from('sports_posts')
      .update(updates)
      .eq('id', id)
      .select()
    if (!error && data && data.length > 0) {
      return data[0] as SportsPostRecord
    }
  } catch {
    // Fall back to local JSON
  }

  const local = await readLocalSports()
  let updatedItem: SportsPostRecord | null = null
  const next = local.map(p => {
    if (p.id === id) {
      updatedItem = { ...p, ...updates, updated_at: new Date().toISOString() }
      return updatedItem
    }
    return p
  })
  await writeLocalSports(next)
  return updatedItem
}

export async function deleteSportsPost(id: string): Promise<void> {
  try {
    await supabaseServer.from('sports_posts').delete().eq('id', id)
  } catch {
    // Ignore
  }

  const local = await readLocalSports()
  await writeLocalSports(local.filter(p => p.id !== id))
}
