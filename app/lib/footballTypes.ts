export interface LineupPlayer {
  number: number
  name: string
  position: 'GK' | 'DF' | 'MF' | 'FW'
  club?: string
}

export interface SLPLClub {
  id: string
  name: string
  shortName: string
  city: string
  stadium: string
  founded: string
  colors: [string, string]
  badge_url?: string
  bio: string
  startingXI: LineupPlayer[]
}

export interface FootballHubData {
  nationalTeam: {
    name: string
    nickname: string
    coach: string
    formation: string
    homeStadium: string
    startingXI: LineupPlayer[]
  }
  clubs: SLPLClub[]
}

function makeDefaultClubXI(clubName: string): LineupPlayer[] {
  return [
    { number: 1, name: `${clubName} GK`, position: 'GK' },
    { number: 2, name: `${clubName} RB`, position: 'DF' },
    { number: 4, name: `${clubName} CB`, position: 'DF' },
    { number: 5, name: `${clubName} CB`, position: 'DF' },
    { number: 3, name: `${clubName} LB`, position: 'DF' },
    { number: 6, name: `${clubName} CDM`, position: 'MF' },
    { number: 8, name: `${clubName} CM`, position: 'MF' },
    { number: 10, name: `${clubName} CAM`, position: 'MF' },
    { number: 7, name: `${clubName} RW`, position: 'FW' },
    { number: 11, name: `${clubName} LW`, position: 'FW' },
    { number: 9, name: `${clubName} ST`, position: 'FW' },
  ]
}

export const DEFAULT_FOOTBALL_HUB: FootballHubData = {
  nationalTeam: {
    name: 'Sierra Leone National Football Team',
    nickname: 'Leone Stars',
    coach: 'Amidu Karim',
    formation: '4-3-3',
    homeStadium: 'Bo Stadium / Samuel Kanyon Doe',
    startingXI: [
      { number: 1, name: 'Mohamed Nabal Kamara', position: 'GK', club: 'East End Lions' },
      { number: 2, name: 'Osman Kakay', position: 'DF', club: 'Boavista' },
      { number: 5, name: 'Steven Caulker', position: 'DF', club: 'Keciorengucu' },
      { number: 15, name: 'Abdul Jarju Kabia', position: 'DF', club: 'Bo Rangers' },
      { number: 3, name: 'Emmanuel Samadia', position: 'DF', club: 'Hartford Athletic' },
      { number: 6, name: 'Mohamed Medo Kamara', position: 'MF', club: 'Ports Authority' },
      { number: 8, name: 'Alhassan Koroma', position: 'MF', club: 'Al-Shahaniya' },
      { number: 10, name: 'Mustapha Bundu', position: 'MF', club: 'Plymouth Argyle' },
      { number: 7, name: 'Augustus Kargbo', position: 'FW', club: 'Blackburn Rovers' },
      { number: 11, name: 'Amadou Bakayoko', position: 'FW', club: 'Hokkaido Consadole' },
      { number: 9, name: 'Kei Kamara', position: 'FW', club: 'Los Angeles FC' },
    ],
  },
  clubs: [
    {
      id: 'bo-rangers',
      name: 'Bo Rangers FC',
      shortName: 'BOR',
      city: 'Bo',
      stadium: 'Southern Arena, Bo',
      founded: '1954',
      colors: ['#16a34a', '#facc15'],
      bio: 'Reigning powerhouse from Bo and multi-time Sierra Leone Premier League champions, playing at the modern Southern Arena.',
      startingXI: makeDefaultClubXI('Bo Rangers'),
    },
    {
      id: 'east-end-lions',
      name: 'East End Lions FC',
      shortName: 'EEL',
      city: 'Freetown',
      stadium: 'Trade Centre Field',
      founded: '1928',
      colors: ['#dc2626', '#111827'],
      bio: 'One of Sierra Leone’s oldest and most decorated clubs ("The Killers"), boasting a fierce Freetown fanbase and rich title history.',
      startingXI: makeDefaultClubXI('East End Lions'),
    },
    {
      id: 'mighty-blackpool',
      name: 'Mighty Blackpool FC',
      shortName: 'MBP',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '1923',
      colors: ['#1d4ed8', '#ffffff'],
      bio: 'Founded in 1923, Mighty Blackpool ("Tiss Tass") is the oldest club in Sierra Leone with a legendary championship pedigree.',
      startingXI: makeDefaultClubXI('Mighty Blackpool'),
    },
    {
      id: 'fc-kallon',
      name: 'FC Kallon',
      shortName: 'FCK',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '2002',
      colors: ['#15803d', '#ffffff'],
      bio: 'Owned by Sierra Leone legend Mohamed Kallon, renowned for developing top youth prospects and playing attacking football.',
      startingXI: makeDefaultClubXI('FC Kallon'),
    },
    {
      id: 'bhantal-fc',
      name: 'Bhantal FC',
      shortName: 'BHA',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '2018',
      colors: ['#0284c7', '#f59e0b'],
      bio: 'Ambitious Freetown contenders known for disciplined pressing, rapid rise in the top flight, and strong title challenges.',
      startingXI: makeDefaultClubXI('Bhantal'),
    },
    {
      id: 'ports-authority',
      name: 'Ports Authority FC',
      shortName: 'POR',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '1965',
      colors: ['#1e40af', '#fbbf24'],
      bio: 'Historic institutional club ("Waterfront Boys") with multiple Premier League titles and continental appearances.',
      startingXI: makeDefaultClubXI('Ports Authority'),
    },
    {
      id: 'diamond-stars',
      name: 'Diamond Stars FC',
      shortName: 'DIA',
      city: 'Kono',
      stadium: 'Koidu Town Field',
      founded: '1954',
      colors: ['#0ea5e9', '#1e293b'],
      bio: 'Pride of Kono District ("The Killers of Kono"), two-time national champions with passionate eastern support.',
      startingXI: makeDefaultClubXI('Diamond Stars'),
    },
    {
      id: 'bai-bureh-warriors',
      name: 'Bai Bureh Warriors',
      shortName: 'BBW',
      city: 'Port Loko',
      stadium: 'Port Loko Field',
      founded: '2008',
      colors: ['#b91c1c', '#facc15'],
      bio: 'Representing Port Loko District, famous for physical resilience and strong home performances.',
      startingXI: makeDefaultClubXI('Bai Bureh'),
    },
    {
      id: 'wusum-stars',
      name: 'Wusum Stars',
      shortName: 'WUS',
      city: 'Makeni',
      stadium: 'Wusum Field, Makeni',
      founded: '1980',
      colors: ['#16a34a', '#ffffff'],
      bio: 'Northern Province’s flagship club from Makeni, competing fiercely in the Sierra Leone Premier League.',
      startingXI: makeDefaultClubXI('Wusum Stars'),
    },
    {
      id: 'slifa',
      name: 'Freetonians SLIFA',
      shortName: 'SLI',
      city: 'Freetown',
      stadium: 'SLIFA Complex',
      founded: '2014',
      colors: ['#2563eb', '#f97316'],
      bio: 'Youth-focused academy club promoting technical football and exporting Sierra Leonean talent abroad.',
      startingXI: makeDefaultClubXI('SLIFA'),
    },
    {
      id: 'wilberforce-strikers',
      name: 'Wilberforce Strikers',
      shortName: 'WIL',
      city: 'Freetown',
      stadium: 'Parade Grounds',
      founded: '2010',
      colors: ['#7c3aed', '#ffffff'],
      bio: 'Western Area club known for pacey wingers and competitive Freetown derbies.',
      startingXI: makeDefaultClubXI('Wilberforce'),
    },
    {
      id: 'old-edwardians',
      name: 'Old Edwardians FC',
      shortName: 'OLD',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '1950',
      colors: ['#1e3a8a', '#facc15'],
      bio: 'Historic club ("Maypark Boys") rooted in St. Edward’s Secondary School heritage with FA Cup & League pedigree.',
      startingXI: makeDefaultClubXI('Old Edwardians'),
    },
    {
      id: 'luawa-fc',
      name: 'Luawa FC',
      shortName: 'LUA',
      city: 'Kailahun',
      stadium: 'Kailahun Field',
      founded: '2017',
      colors: ['#059669', '#fde047'],
      bio: 'Representing Kailahun District in the top flight with gritty, counter-attacking football.',
      startingXI: makeDefaultClubXI('Luawa'),
    },
    {
      id: 'bullom-stars',
      name: 'Bullom Stars FC',
      shortName: 'BUL',
      city: 'Lungi',
      stadium: 'Lungi Field',
      founded: '2016',
      colors: ['#0369a1', '#ffffff'],
      bio: 'Lungi-based Premier League side bringing top-tier football to Kaffu Bullom.',
      startingXI: makeDefaultClubXI('Bullom Stars'),
    },
    {
      id: 'freetown-city',
      name: 'Freetown City FC',
      shortName: 'FCC',
      city: 'Freetown',
      stadium: 'Approved School Field',
      founded: '1961',
      colors: ['#dc2626', '#ffffff'],
      bio: 'Capital city side with deep community roots and decades of top-division competition.',
      startingXI: makeDefaultClubXI('Freetown City'),
    },
    {
      id: 'abacha-city',
      name: 'Abacha City FC',
      shortName: 'ABA',
      city: 'Freetown',
      stadium: 'Parade Grounds',
      founded: '2019',
      colors: ['#ea580c', '#0f172a'],
      bio: 'Vibrant Freetown side representing the energetic central market district.',
      startingXI: makeDefaultClubXI('Abacha City'),
    },
    {
      id: 'real-republicans',
      name: 'Real Republicans FC',
      shortName: 'REP',
      city: 'Freetown',
      stadium: 'Trade Centre Field',
      founded: '1961',
      colors: ['#16a34a', '#1e293b'],
      bio: 'Historic Sierra Leonean club with proud championship traditions.',
      startingXI: makeDefaultClubXI('Real Republicans'),
    },
    {
      id: 'kamboi-eagles',
      name: 'Kamboi Eagles FC',
      shortName: 'KAM',
      city: 'Kenema',
      stadium: 'Kenema Town Field',
      founded: '1957',
      colors: ['#ca8a04', '#111827'],
      bio: 'Kenema’s pride ("The Eagles"), known for passionate eastern crowds and FA Cup triumphs.',
      startingXI: makeDefaultClubXI('Kamboi Eagles'),
    },
    {
      id: 'makeni-city',
      name: 'Makeni City FC',
      shortName: 'MAK',
      city: 'Makeni',
      stadium: 'Wusum Field, Makeni',
      founded: '2015',
      colors: ['#0d9488', '#ffffff'],
      bio: 'Fast-growing Makeni club showcasing northern Sierra Leonean football talent.',
      startingXI: makeDefaultClubXI('Makeni City'),
    },
    {
      id: 'lamboi-fc',
      name: 'Lamboi FC',
      shortName: 'LAM',
      city: 'Lungi',
      stadium: 'Lungi Field',
      founded: '2014',
      colors: ['#4f46e5', '#facc15'],
      bio: 'Competitive Lungi side known for strong teamwork and disciplined defense.',
      startingXI: makeDefaultClubXI('Lamboi'),
    },
  ],
}
