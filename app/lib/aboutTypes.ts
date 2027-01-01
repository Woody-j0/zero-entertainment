export interface AboutStat {
  num: string
  label: string
}

export interface AboutValue {
  icon: string
  title: string
  desc: string
}

export interface AboutTeamMember {
  name: string
  role: string
  bio: string
  emoji: string
  image_url?: string
}

export interface AboutContent {
  heroSubtitle: string
  stats: AboutStat[]
  missionTitle: string
  missionParagraph1: string
  missionParagraph2: string
  madeInTitle: string
  madeInDesc: string
  values: AboutValue[]
  team: AboutTeamMember[]
  ctaTitle: string
  ctaDesc: string
}

export const DEFAULT_ABOUT_CONTENT: AboutContent = {
  heroSubtitle:
    "We are Sierra Leone's premier entertainment platform — built by Salone people, for Salone people and the world.",
  stats: [
    { num: '2025', label: 'Founded' },
    { num: '500+', label: 'Artists' },
    { num: '10K+', label: 'Monthly Readers' },
    { num: '6', label: 'Content Categories' },
  ],
  missionTitle: 'Putting Sierra Leone Entertainment On The World Map',
  missionParagraph1:
    'Zero Entertainment was born from a simple belief — Sierra Leone has world class talent, culture and creativity that deserves a world class platform to showcase it.',
  missionParagraph2:
    'From music to fashion, news to rankings, we cover every corner of Sierra Leone entertainment with passion, authenticity and pride. We are not just a website — we are a movement.',
  madeInTitle: 'Made in Sierra Leone',
  madeInDesc:
    'Every article, every review, every ranking — created with love and pride for our beautiful country and its incredible people.',
  values: [
    {
      icon: '🇸🇱',
      title: 'Salone First',
      desc: 'We celebrate Sierra Leone culture, talent and creativity above everything else.',
    },
    {
      icon: '🎯',
      title: 'Authentic',
      desc: 'Real stories, real artists, real culture. No fluff, no fake — just pure Salone.',
    },
    {
      icon: '🌍',
      title: 'Global Vision',
      desc: 'We believe Sierra Leone entertainment deserves a global stage and we are building it.',
    },
    {
      icon: '🤝',
      title: 'Community',
      desc: 'We exist to serve the Sierra Leone creative community and help artists grow.',
    },
  ],
  team: [
    {
      name: 'Woody Astarte',
      role: 'Founder & CEO',
      bio: 'Artist, entrepreneur and visionary behind Zero Entertainment. Passionate about elevating Sierra Leone culture globally.',
      emoji: '👑',
    },
    {
      name: 'Content Team',
      role: 'News & Media',
      bio: 'A dedicated team of writers and journalists covering everything happening in Sierra Leone entertainment.',
      emoji: '📰',
    },
    {
      name: 'Music Team',
      role: 'Music Curation',
      bio: 'Music lovers and industry insiders handpicking the best Sierra Leone music for our platform.',
      emoji: '🎵',
    },
    {
      name: 'Fashion Team',
      role: 'Style & Culture',
      bio: 'Fashion enthusiasts documenting the vibrant style scene emerging from Freetown and beyond.',
      emoji: '👗',
    },
  ],
  ctaTitle: 'Join The Movement',
  ctaDesc:
    'Whether you are an artist, journalist, designer or just a fan — there is a place for you at Zero Entertainment.',
}
