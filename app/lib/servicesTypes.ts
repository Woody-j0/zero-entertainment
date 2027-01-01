export interface ServicePackage {
  label: string
  price: string
}

export interface ServiceItem {
  id: string
  icon: string
  title: string
  summary: string
  note?: string
  packages: ServicePackage[]
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'music-distribution',
    icon: '🎵',
    title: 'Music Distribution',
    summary:
      'Release your music globally on Spotify, Apple Music, YouTube Music, Audiomack & more. We also assist with existing Amuse, TuneCore, Ditto, and DistroKid accounts.',
    packages: [
      { label: 'New Distribution', price: 'Le 100.00' },
      { label: 'Existing Account Assistance', price: 'Custom / Consultation' },
    ],
  },
  {
    id: 'website-development',
    icon: '💻',
    title: 'Website Development',
    summary:
      'Custom, professional websites for businesses, brands, artists, e-commerce, portfolios, NGOs, schools, and entertainment platforms.',
    packages: [{ label: 'Booking Fee (Project Consultation)', price: 'Le 50.00' }],
  },
  {
    id: 'studio-sessions',
    icon: '🎙️',
    title: 'Studio Sessions',
    summary:
      'Industry-standard vocal recording, mixtape production, mixing, and mastering services tailored for artists.',
    packages: [
      { label: 'Studio Session', price: 'Le 40.00' },
      { label: 'Mixtape Recording', price: 'Le 400.00' },
      { label: 'Mixing & Mastering', price: 'Le 400.00' },
    ],
  },
  {
    id: 'promotion',
    icon: '📣',
    title: 'Music / Video Promotion',
    summary:
      'Amplify your music, videos, events, and brand across Zero Entertainment platforms and partner networks.',
    packages: [
      { label: 'Single Post (Booking Fee: Le 50.00)', price: 'Le 500.00' },
      { label: 'Monthly Promotion (Booking Fee: Le 50.00)', price: 'Le 2,000.00' },
    ],
  },
  {
    id: 'interview-podcast',
    icon: '🎧',
    title: 'Interview / Podcast',
    summary:
      'Share your story and connect with audiences on our outdoor interview series or podcast platform.',
    packages: [
      { label: 'Outdoor Interview (Booking Fee: Le 50.00)', price: 'Le 50.00' },
      { label: 'Podcast Feature (Booking Fee: Le 50.00)', price: 'Le 200.00' },
    ],
  },
  {
    id: 'event-coverage',
    icon: '📸',
    title: 'Event Coverage',
    summary:
      'Full media coverage for concerts, parties, weddings, corporate events, and cultural showcases.',
    note: 'Final pricing is negotiable based on the event and location.',
    packages: [{ label: 'Event Coverage Booking Price', price: 'Le 100.00' }],
  },
  {
    id: 'social-media',
    icon: '📱',
    title: 'Social Media Management',
    summary:
      'End-to-end social media strategy, content posting, audience growth, and account management.',
    packages: [
      { label: 'Monthly Management (Booking Fee: Le 100.00)', price: 'Le 1,500.00' },
    ],
  },
]
