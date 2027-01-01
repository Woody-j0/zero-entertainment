export type SubmissionStatus = 'pending' | 'reviewing' | 'approved' | 'published' | 'declined'
export type PaymentStatus = 'unverified' | 'verified' | 'rejected'

export interface SubmissionTier {
  id: string
  badge: string
  title: string
  price: number
  desc: string
}

export interface SubmissionSettings {
  requirePayment: boolean
  currency: string
  orangeMoneyNumber: string
  orangeMoneyName: string
  afrimoneyNumber: string
  afrimoneyName: string
  qmoneyNumber: string
  qmoneyName: string
  bankDetails: string
  paymentInstructions: string
  tiers: SubmissionTier[]
}

export const DEFAULT_SUBMISSION_SETTINGS: SubmissionSettings = {
  requirePayment: true,
  currency: 'Le',
  orangeMoneyNumber: '+232 78 659 487',
  orangeMoneyName: 'Zero Entertainment',
  afrimoneyNumber: '+232 77 000 000',
  afrimoneyName: 'Zero Entertainment',
  qmoneyNumber: '+232 30 000 000',
  qmoneyName: 'Zero Entertainment',
  bankDetails: '',
  paymentInstructions:
    'Send the exact submission fee for your chosen package via Orange Money, Afrimoney, or Qmoney, then enter your Transaction ID and sender number below. Your track becomes eligible for posting once payment is verified by our team.',
  tiers: [
    {
      id: 'Standard Feature',
      badge: 'ELIGIBLE FEATURE',
      title: 'Standard Website Feature',
      price: 100,
      desc: 'Required fee for A&R review and posting on the Zero Entertainment Music page.',
    },
    {
      id: 'Homepage Spotlight',
      badge: 'POPULAR',
      title: 'Homepage Spotlight',
      price: 250,
      desc: 'Priority review + featured placement on Homepage & Music page.',
    },
    {
      id: 'Video Premiere',
      badge: 'VISUALS',
      title: 'Video Premiere',
      price: 350,
      desc: 'Exclusive YouTube & Social Hub premiere across our channels.',
    },
    {
      id: 'Full Promo & Distribution',
      badge: 'PRO CAMPAIGN',
      title: 'Full Promo & Distribution',
      price: 500,
      desc: 'Global DSP distribution + social media & press rollout.',
    },
  ],
}

export interface MusicSubmission {
  id: string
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
  promotionPackage: string
  feeAmount: number
  currency: string
  paymentMethod?: string
  paymentReference?: string
  payerInfo?: string
  paymentStatus: PaymentStatus
  status: SubmissionStatus
  adminNote?: string
  createdAt: string
  updatedAt?: string
}
