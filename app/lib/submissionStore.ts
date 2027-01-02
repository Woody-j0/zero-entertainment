import fs from 'fs/promises'
import path from 'path'
import { supabaseServer } from './supabaseServer'
import { sanitizeStreamingLinks } from './songStreamingLinks'
import {
  DEFAULT_SUBMISSION_SETTINGS,
  type MusicSubmission,
  type PaymentStatus,
  type SubmissionSettings,
  type SubmissionStatus,
  type SubmissionStreamingLinks,
  type SubmissionTier,
} from './submissionTypes'

export {
  DEFAULT_SUBMISSION_SETTINGS,
  type MusicSubmission,
  type PaymentStatus,
  type SubmissionSettings,
  type SubmissionStatus,
  type SubmissionStreamingLinks,
  type SubmissionTier,
}

const SUBMISSIONS_PATH = path.join(process.cwd(), 'data', 'music-submissions.json')
const SETTINGS_PATH = path.join(process.cwd(), 'data', 'submission-settings.json')
let memorySubmissions: MusicSubmission[] = []
let memorySettings: SubmissionSettings = DEFAULT_SUBMISSION_SETTINGS

function mapRowToSubmission(row: any): MusicSubmission {
  return {
    id: String(row.id),
    artistName: String(row.artist_name || ''),
    trackTitle: String(row.track_title || ''),
    featuring: row.featuring || undefined,
    genre: String(row.genre || 'AFROBEATS'),
    releaseType: String(row.release_type || 'Single'),
    releaseDate: row.release_date || undefined,
    streamingUrl: String(row.streaming_url || ''),
    youtubeUrl: row.youtube_url || undefined,
    streaming_links: sanitizeStreamingLinks(row.streaming_links),
    coverUrl: row.cover_url || undefined,
    email: String(row.email || ''),
    whatsapp: String(row.whatsapp || ''),
    city: row.city || undefined,
    bioOrStory: row.bio_or_story || undefined,
    promotionPackage: String(row.promotion_package || 'Standard Feature'),
    feeAmount: Number(row.fee_amount) || 0,
    currency: String(row.currency || 'Le'),
    paymentMethod: row.payment_method || undefined,
    paymentReference: row.payment_reference || undefined,
    payerInfo: row.payer_info || undefined,
    paymentStatus: (row.payment_status as PaymentStatus) || 'unverified',
    status: (row.status as SubmissionStatus) || 'pending',
    adminNote: row.admin_note || undefined,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || undefined,
  }
}

function mapSubmissionToRow(item: MusicSubmission) {
  return {
    id: item.id,
    artist_name: item.artistName,
    track_title: item.trackTitle,
    featuring: item.featuring || null,
    genre: item.genre,
    release_type: item.releaseType,
    release_date: item.releaseDate || null,
    streaming_url: item.streamingUrl,
    youtube_url: item.youtubeUrl || null,
    streaming_links: sanitizeStreamingLinks(item.streaming_links),
    cover_url: item.coverUrl || null,
    email: item.email,
    whatsapp: item.whatsapp,
    city: item.city || null,
    bio_or_story: item.bioOrStory || null,
    promotion_package: item.promotionPackage,
    fee_amount: item.feeAmount,
    currency: item.currency,
    payment_method: item.paymentMethod || null,
    payment_reference: item.paymentReference || null,
    payer_info: item.payerInfo || null,
    payment_status: item.paymentStatus,
    status: item.status,
    admin_note: item.adminNote || null,
    created_at: item.createdAt,
    updated_at: item.updatedAt || null,
  }
}

async function readLocalSubmissions(): Promise<MusicSubmission[]> {
  try {
    const raw = await fs.readFile(SUBMISSIONS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      memorySubmissions = parsed
      return parsed
    }
  } catch {
    // Fall back to memory
  }
  return memorySubmissions
}

async function writeLocalSubmissions(list: MusicSubmission[]): Promise<void> {
  memorySubmissions = list
  try {
    await fs.mkdir(path.dirname(SUBMISSIONS_PATH), { recursive: true })
    await fs.writeFile(SUBMISSIONS_PATH, JSON.stringify(list, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function readSubmissionSettings(): Promise<SubmissionSettings> {
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SUBMISSION_SETTINGS,
      ...parsed,
      tiers:
        Array.isArray(parsed?.tiers) && parsed.tiers.length > 0
          ? parsed.tiers
          : DEFAULT_SUBMISSION_SETTINGS.tiers,
    }
  } catch {
    return memorySettings
  }
}

export async function saveSubmissionSettings(
  next: SubmissionSettings
): Promise<SubmissionSettings> {
  memorySettings = next
  try {
    await fs.mkdir(path.dirname(SETTINGS_PATH), { recursive: true })
    await fs.writeFile(SETTINGS_PATH, JSON.stringify(next, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return next
}

export async function listSubmissionsWithMeta(): Promise<{
  data: MusicSubmission[]
  storage: 'supabase' | 'local'
}> {
  try {
    const { data, error } = await supabaseServer
      .from('music_submissions')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && Array.isArray(data)) {
      return {
        data: data.map(mapRowToSubmission),
        storage: 'supabase',
      }
    }
  } catch {
    // Fallback below
  }

  return {
    data: await readLocalSubmissions(),
    storage: 'local',
  }
}

export async function listSubmissions(): Promise<MusicSubmission[]> {
  const res = await listSubmissionsWithMeta()
  return res.data
}

export async function createSubmission(input: {
  artistName: string
  trackTitle: string
  featuring?: string
  genre: string
  releaseType: string
  releaseDate?: string
  streamingUrl: string
  youtubeUrl?: string
  streaming_links?: SubmissionStreamingLinks
  coverUrl?: string
  email: string
  whatsapp: string
  city?: string
  bioOrStory?: string
  promotionPackage?: string
  feeAmount?: number
  currency?: string
  paymentMethod?: string
  paymentReference?: string
  payerInfo?: string
}): Promise<{ item: MusicSubmission; storage: 'supabase' | 'local' }> {
  const sanitizedLinks = sanitizeStreamingLinks(input.streaming_links)
  if (input.youtubeUrl?.trim() && !sanitizedLinks.youtube_music) {
    sanitizedLinks.youtube_music = input.youtubeUrl.trim()
  }

  const item: MusicSubmission = {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    artistName: input.artistName.trim(),
    trackTitle: input.trackTitle.trim(),
    featuring: input.featuring?.trim() || undefined,
    genre: input.genre.trim() || 'AFROBEATS',
    releaseType: input.releaseType.trim() || 'Single',
    releaseDate: input.releaseDate?.trim() || undefined,
    streamingUrl: input.streamingUrl.trim(),
    youtubeUrl: sanitizedLinks.youtube_music || input.youtubeUrl?.trim() || undefined,
    streaming_links: sanitizedLinks,
    coverUrl: input.coverUrl?.trim() || undefined,
    email: input.email.trim(),
    whatsapp: input.whatsapp.trim(),
    city: input.city?.trim() || undefined,
    bioOrStory: input.bioOrStory?.trim() || undefined,
    promotionPackage: input.promotionPackage?.trim() || 'Standard Feature',
    feeAmount: Number(input.feeAmount) || 0,
    currency: input.currency?.trim() || 'Le',
    paymentMethod: input.paymentMethod?.trim() || undefined,
    paymentReference: input.paymentReference?.trim() || undefined,
    payerInfo: input.payerInfo?.trim() || undefined,
    paymentStatus: 'unverified',
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  // Try Supabase first (persistent across Vercel serverless instances)
  try {
    const { data, error } = await supabaseServer
      .from('music_submissions')
      .insert([mapSubmissionToRow(item)])
      .select()
    if (!error && data && data[0]) {
      return { item: mapRowToSubmission(data[0]), storage: 'supabase' }
    }
  } catch {
    // Fall back to local JSON
  }

  const list = await readLocalSubmissions()
  await writeLocalSubmissions([item, ...list])
  return { item, storage: 'local' }
}

export async function updateSubmission(
  id: string,
  patch: {
    status?: SubmissionStatus
    paymentStatus?: PaymentStatus
    adminNote?: string
    streaming_links?: SubmissionStreamingLinks
  }
): Promise<MusicSubmission | null> {
  const now = new Date().toISOString()

  try {
    const dbPatch: Record<string, any> = { updated_at: now }
    if (patch.status) dbPatch.status = patch.status
    if (patch.paymentStatus) dbPatch.payment_status = patch.paymentStatus
    if (patch.adminNote !== undefined) dbPatch.admin_note = patch.adminNote
    if (patch.streaming_links !== undefined) {
      const sanitized = sanitizeStreamingLinks(patch.streaming_links)
      dbPatch.streaming_links = sanitized
      if (sanitized.youtube_music) dbPatch.youtube_url = sanitized.youtube_music
      const firstUrl = Object.values(sanitized).find(Boolean)
      if (firstUrl) dbPatch.streaming_url = firstUrl
    }

    const { data, error } = await supabaseServer
      .from('music_submissions')
      .update(dbPatch)
      .eq('id', id)
      .select()
    if (!error && data && data[0]) {
      return mapRowToSubmission(data[0])
    }
  } catch {
    // Fall back to local JSON
  }

  const list = await readLocalSubmissions()
  let updated: MusicSubmission | null = null
  const next = list.map((s) => {
    if (s.id !== id) return s
    const nextLinks =
      patch.streaming_links !== undefined
        ? sanitizeStreamingLinks(patch.streaming_links)
        : s.streaming_links
    updated = {
      ...s,
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.paymentStatus ? { paymentStatus: patch.paymentStatus } : {}),
      ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
      ...(patch.streaming_links !== undefined ? { streaming_links: nextLinks } : {}),
      updatedAt: now,
    }
    return updated
  })
  if (!updated) return null
  await writeLocalSubmissions(next)
  return updated
}

export async function deleteSubmission(id: string): Promise<boolean> {
  try {
    const { error, count } = await supabaseServer
      .from('music_submissions')
      .delete({ count: 'exact' })
      .eq('id', id)
    if (!error && (count ?? 0) > 0) {
      return true
    }
  } catch {
    // Fall back to local JSON
  }

  const list = await readLocalSubmissions()
  const next = list.filter((s) => s.id !== id)
  if (next.length === list.length) return false
  await writeLocalSubmissions(next)
  return true
}
