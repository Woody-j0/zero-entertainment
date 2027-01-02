import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import { sanitizeStreamingLinks } from '../../lib/songStreamingLinks'
import {
  createSubmission,
  listSubmissionsWithMeta,
  readSubmissionSettings,
} from '../../lib/submissionStore'

export const dynamic = 'force-dynamic'

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export async function GET(req: Request) {
  await requireStaffUser(req)
  const { data, storage } = await listSubmissionsWithMeta()
  return NextResponse.json({ data, storage })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const artistName = typeof body?.artistName === 'string' ? body.artistName.trim() : ''
    const trackTitle = typeof body?.trackTitle === 'string' ? body.trackTitle.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    const whatsapp = typeof body?.whatsapp === 'string' ? body.whatsapp.trim() : ''
    const promotionPackage =
      typeof body?.promotionPackage === 'string' ? body.promotionPackage.trim() : 'Standard Feature'
    const paymentMethod =
      typeof body?.paymentMethod === 'string' ? body.paymentMethod.trim() : ''
    const paymentReference =
      typeof body?.paymentReference === 'string' ? body.paymentReference.trim() : ''
    const payerInfo = typeof body?.payerInfo === 'string' ? body.payerInfo.trim() : ''

    const rawStreamingLinks = sanitizeStreamingLinks(body?.streaming_links)
    const fallbackUrl = typeof body?.streamingUrl === 'string' ? body.streamingUrl.trim() : ''
    const fallbackYoutube = typeof body?.youtubeUrl === 'string' ? body.youtubeUrl.trim() : ''
    if (fallbackYoutube && !rawStreamingLinks.youtube_music) {
      rawStreamingLinks.youtube_music = fallbackYoutube
    }

    // Validate every provided streaming URL
    for (const [key, url] of Object.entries(rawStreamingLinks)) {
      if (url && !isValidHttpUrl(url)) {
        return NextResponse.json(
          { error: `Invalid URL for ${key.replace('_', ' ')}. Links must start with https:// or http://.` },
          { status: 400 }
        )
      }
    }

    const firstLink = Object.values(rawStreamingLinks).find(Boolean) || fallbackUrl
    if (!artistName || !trackTitle || !firstLink || !email || !whatsapp) {
      return NextResponse.json(
        {
          error:
            'Please fill in Artist Name, Track Title, at least one Streaming Link, Email, and WhatsApp number.',
        },
        { status: 400 }
      )
    }

    if (!isValidHttpUrl(firstLink)) {
      return NextResponse.json(
        { error: 'Streaming / Demo Link must be a valid URL starting with https:// or http://.' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const settings = await readSubmissionSettings()
    const matchedTier =
      settings.tiers.find((t) => t.id === promotionPackage || t.title === promotionPackage) ||
      settings.tiers[0]
    const feeAmount = settings.requirePayment && matchedTier ? Number(matchedTier.price) || 0 : 0

    if (settings.requirePayment && feeAmount > 0) {
      if (!paymentMethod || !paymentReference) {
        return NextResponse.json(
          {
            error: `Payment of ${settings.currency} ${feeAmount} is required. Please select a payment method and enter your Transaction ID / Reference.`,
          },
          { status: 400 }
        )
      }
    }

    const { item, storage } = await createSubmission({
      artistName,
      trackTitle,
      featuring: typeof body?.featuring === 'string' ? body.featuring : undefined,
      genre: typeof body?.genre === 'string' ? body.genre : 'AFROBEATS',
      releaseType: typeof body?.releaseType === 'string' ? body.releaseType : 'Single',
      releaseDate: typeof body?.releaseDate === 'string' ? body.releaseDate : undefined,
      streamingUrl: firstLink,
      youtubeUrl: rawStreamingLinks.youtube_music || fallbackYoutube || undefined,
      streaming_links: rawStreamingLinks,
      coverUrl: typeof body?.coverUrl === 'string' ? body.coverUrl : undefined,
      email,
      whatsapp,
      city: typeof body?.city === 'string' ? body.city : undefined,
      bioOrStory: typeof body?.bioOrStory === 'string' ? body.bioOrStory : undefined,
      promotionPackage: matchedTier?.title || promotionPackage,
      feeAmount,
      currency: settings.currency || 'Le',
      paymentMethod: paymentMethod || undefined,
      paymentReference: paymentReference || undefined,
      payerInfo: payerInfo || undefined,
    })

    return NextResponse.json({ success: true, data: item, storage }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid submission payload.' }, { status: 400 })
  }
}
