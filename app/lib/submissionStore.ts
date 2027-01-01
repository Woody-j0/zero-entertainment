import fs from 'fs/promises'
import path from 'path'
import {
  DEFAULT_SUBMISSION_SETTINGS,
  type MusicSubmission,
  type PaymentStatus,
  type SubmissionSettings,
  type SubmissionStatus,
  type SubmissionTier,
} from './submissionTypes'

export {
  DEFAULT_SUBMISSION_SETTINGS,
  type MusicSubmission,
  type PaymentStatus,
  type SubmissionSettings,
  type SubmissionStatus,
  type SubmissionTier,
}

const SUBMISSIONS_PATH = path.join(process.cwd(), 'data', 'music-submissions.json')
const SETTINGS_PATH = path.join(process.cwd(), 'data', 'submission-settings.json')
let memorySubmissions: MusicSubmission[] = []
let memorySettings: SubmissionSettings = DEFAULT_SUBMISSION_SETTINGS

async function writeSubmissions(list: MusicSubmission[]): Promise<void> {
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

export async function listSubmissions(): Promise<MusicSubmission[]> {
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

export async function createSubmission(input: {
  artistName: string
  trackTitle: string
  featuring?: string
  genre: string
  releaseType: string
  releaseDate?: string
  streamingUrl: string
  youtubeUrl?: string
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
}): Promise<MusicSubmission> {
  const list = await listSubmissions()
  const item: MusicSubmission = {
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    artistName: input.artistName.trim(),
    trackTitle: input.trackTitle.trim(),
    featuring: input.featuring?.trim() || undefined,
    genre: input.genre.trim() || 'AFROBEATS',
    releaseType: input.releaseType.trim() || 'Single',
    releaseDate: input.releaseDate?.trim() || undefined,
    streamingUrl: input.streamingUrl.trim(),
    youtubeUrl: input.youtubeUrl?.trim() || undefined,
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
  const next = [item, ...list]
  await writeSubmissions(next)
  return item
}

export async function updateSubmission(
  id: string,
  patch: {
    status?: SubmissionStatus
    paymentStatus?: PaymentStatus
    adminNote?: string
  }
): Promise<MusicSubmission | null> {
  const list = await listSubmissions()
  let updated: MusicSubmission | null = null
  const next = list.map((s) => {
    if (s.id !== id) return s
    updated = {
      ...s,
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.paymentStatus ? { paymentStatus: patch.paymentStatus } : {}),
      ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
      updatedAt: new Date().toISOString(),
    }
    return updated
  })
  if (!updated) return null
  await writeSubmissions(next)
  return updated
}

export async function deleteSubmission(id: string): Promise<boolean> {
  const list = await listSubmissions()
  const next = list.filter((s) => s.id !== id)
  if (next.length === list.length) return false
  await writeSubmissions(next)
  return true
}
