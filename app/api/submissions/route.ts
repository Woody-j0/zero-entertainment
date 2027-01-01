import { NextResponse } from 'next/server'
import { requireStaffUser } from '../../lib/authServer'
import {
  createSubmission,
  listSubmissions,
  readSubmissionSettings,
} from '../../lib/submissionStore'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  await requireStaffUser(req)
  const submissions = await listSubmissions()
  return NextResponse.json({ data: submissions })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const artistName = typeof body?.artistName === 'string' ? body.artistName.trim() : ''
    const trackTitle = typeof body?.trackTitle === 'string' ? body.trackTitle.trim() : ''
    const streamingUrl = typeof body?.streamingUrl === 'string' ? body.streamingUrl.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    const whatsapp = typeof body?.whatsapp === 'string' ? body.whatsapp.trim() : ''
    const promotionPackage =
      typeof body?.promotionPackage === 'string' ? body.promotionPackage.trim() : 'Standard Feature'
    const paymentMethod =
      typeof body?.paymentMethod === 'string' ? body.paymentMethod.trim() : ''
    const paymentReference =
      typeof body?.paymentReference === 'string' ? body.paymentReference.trim() : ''
    const payerInfo = typeof body?.payerInfo === 'string' ? body.payerInfo.trim() : ''

    if (!artistName || !trackTitle || !streamingUrl || !email || !whatsapp) {
      return NextResponse.json(
        {
          error:
            'Please fill in Artist Name, Track Title, Streaming/Demo Link, Email, and WhatsApp number.',
        },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    try {
      const parsed = new URL(streamingUrl)
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Invalid protocol')
      }
    } catch {
      return NextResponse.json(
        { error: 'Streaming / Demo Link must be a valid URL starting with https:// or http://.' },
        { status: 400 }
      )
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

    const created = await createSubmission({
      artistName,
      trackTitle,
      featuring: typeof body?.featuring === 'string' ? body.featuring : undefined,
      genre: typeof body?.genre === 'string' ? body.genre : 'AFROBEATS',
      releaseType: typeof body?.releaseType === 'string' ? body.releaseType : 'Single',
      releaseDate: typeof body?.releaseDate === 'string' ? body.releaseDate : undefined,
      streamingUrl,
      youtubeUrl: typeof body?.youtubeUrl === 'string' ? body.youtubeUrl : undefined,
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

    return NextResponse.json({ success: true, data: created }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid submission payload.' }, { status: 400 })
  }
}
