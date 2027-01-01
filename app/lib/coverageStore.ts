import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { supabaseServer } from './supabaseServer'
import type { CoverageItem, CoverageSetting, CoverageStatus } from './coverageTypes'

const COVERAGE_PATH = path.join(process.cwd(), 'data', 'coverage-posts.json')
let memoryCoverage: CoverageItem[] = []

async function readLocalCoverage(): Promise<CoverageItem[]> {
  try {
    const raw = await fs.readFile(COVERAGE_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : memoryCoverage
  } catch {
    return memoryCoverage
  }
}

async function writeLocalCoverage(items: CoverageItem[]): Promise<void> {
  memoryCoverage = items
  try {
    await fs.mkdir(path.dirname(COVERAGE_PATH), { recursive: true })
    await fs.writeFile(COVERAGE_PATH, JSON.stringify(items, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function listCoverage(publishedOnly = false): Promise<CoverageItem[]> {
  try {
    let query = supabaseServer
      .from('coverage_posts')
      .select('*')
      .order('created_at', { ascending: false })
    if (publishedOnly) {
      query = query.eq('published', true)
    }
    const { data, error } = await query
    if (!error && data) {
      return data as CoverageItem[]
    }
  } catch {
    // Fall back to local JSON
  }

  const local = await readLocalCoverage()
  return publishedOnly ? local.filter(item => item.published) : local
}

export async function createCoverage(input: Partial<CoverageItem>): Promise<CoverageItem> {
  const payload = {
    title: String(input.title || '').trim(),
    category: String(input.category || 'Event Coverage'),
    status: (input.status === 'booked' ? 'booked' : 'captured') as CoverageStatus,
    setting: (['Outdoor', 'Indoor', 'Hybrid'].includes(String(input.setting))
      ? input.setting
      : 'Outdoor') as CoverageSetting,
    location: String(input.location || 'Freetown, Sierra Leone').trim(),
    event_date: String(input.event_date || '').trim(),
    client_name: String(input.client_name || '').trim(),
    summary: String(input.summary || '').trim(),
    image_url: String(input.image_url || '').trim(),
    video_url: String(input.video_url || '').trim(),
    featured: Boolean(input.featured),
    published: input.published !== undefined ? Boolean(input.published) : true,
  }

  try {
    const { data, error } = await supabaseServer.from('coverage_posts').insert([payload]).select()
    if (!error && data && data.length > 0) {
      return data[0] as CoverageItem
    }
  } catch {
    // Fall back to local JSON
  }

  const created: CoverageItem = {
    id: crypto.randomUUID(),
    ...payload,
    created_at: new Date().toISOString(),
  }
  const local = await readLocalCoverage()
  await writeLocalCoverage([created, ...local])
  return created
}

export async function updateCoverage(
  id: string,
  updates: Partial<CoverageItem>
): Promise<CoverageItem | null> {
  try {
    const { data, error } = await supabaseServer
      .from('coverage_posts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
    if (!error && data && data.length > 0) {
      return data[0] as CoverageItem
    }
  } catch {
    // Fall back to local JSON
  }

  const local = await readLocalCoverage()
  let updatedItem: CoverageItem | null = null
  const next = local.map(item => {
    if (item.id === id) {
      updatedItem = { ...item, ...updates, updated_at: new Date().toISOString() }
      return updatedItem
    }
    return item
  })
  await writeLocalCoverage(next)
  return updatedItem
}

export async function deleteCoverage(id: string): Promise<void> {
  try {
    await supabaseServer.from('coverage_posts').delete().eq('id', id)
  } catch {
    // Ignore
  }

  const local = await readLocalCoverage()
  await writeLocalCoverage(local.filter(item => item.id !== id))
}
