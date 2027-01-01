export interface FashionDesigner {
  id: string
  name: string
  brand: string
  specialty: string
  location: string
  bio: string
  image_url: string
  instagram_url: string
  featured?: boolean
}

export interface StyleRating {
  id: string
  person_name: string
  occasion: 'Stage Performance' | 'Video Shoot' | 'Red Carpet' | 'Award Show' | 'Street Style'
  outfit_title: string
  designer_credit: string
  score: number
  verdict: string
  image_url: string
}

export interface FashionAmbassador {
  id: string
  division?: 'female' | 'male'
  title: string
  name: string
  year: string
  highlight: string
  designer_worn: string
  image_url: string
}

export interface TopFashionista {
  id: string
  rank: number
  name: string
  category: 'Designer' | 'Celebrity Stylist' | 'Fashionista' | 'Model'
  signature_style: string
  score: number
  image_url: string
}

export interface FashionHubData {
  designers: FashionDesigner[]
  styleRatings: StyleRating[]
  ambassadors: FashionAmbassador[]
  top10: TopFashionista[]
}

export const DEFAULT_FASHION_HUB: FashionHubData = {
  designers: [
    {
      id: 'des-1',
      name: 'Madam Wokie',
      brand: 'Madam Wokie Couture',
      specialty: 'Luxury African Bridal & Contemporary Couture',
      location: 'Freetown, Sierra Leone',
      bio: 'Internationally acclaimed Sierra Leonean fashion house blending traditional gara, country cloth, and modern high-fashion silhouettes.',
      image_url: '',
      instagram_url: 'https://instagram.com',
      featured: true,
    },
    {
      id: 'des-2',
      name: 'Khadijah Kamara',
      brand: 'Salone Loom Studio',
      specialty: 'Handwoven Country Cloth & Tailored Suits',
      location: 'Wilkinson Road, Freetown',
      bio: 'Reimagining Sierra Leonean heritage textiles for red carpets, global runways, and executive menswear & womenswear.',
      image_url: '',
      instagram_url: 'https://instagram.com',
    },
    {
      id: 'des-3',
      name: 'Alhassan Bangura',
      brand: 'Freetown Street Atelier',
      specialty: 'Afro-Urban Streetwear & Stage Costumes',
      location: 'Lumley, Freetown',
      bio: 'Bold stagewear and music video styling crafted for Sierra Leone’s leading Afrobeats and Hip-Hop performers.',
      image_url: '',
      instagram_url: 'https://instagram.com',
    },
  ],
  styleRatings: [
    {
      id: 'rate-1',
      person_name: 'Drizilik',
      occasion: 'Stage Performance',
      outfit_title: 'Custom Country Cloth Bomber & Tailored Cargo Set',
      designer_credit: 'Freetown Street Atelier',
      score: 9.6,
      verdict: 'Commanding stage presence — effortlessly merges Salone heritage fabric with modern concert streetwear.',
      image_url: '',
    },
    {
      id: 'rate-2',
      person_name: 'Fantacee Wiz',
      occasion: 'Video Shoot',
      outfit_title: 'Royal Indigo Gara Gown with Gold Statement Jewelry',
      designer_credit: 'Madam Wokie Couture',
      score: 9.8,
      verdict: 'Showstopping visual storytelling; rich Sierra Leonean gara dye pops brilliantly on camera.',
      image_url: '',
    },
    {
      id: 'rate-3',
      person_name: 'Markmuday',
      occasion: 'Red Carpet',
      outfit_title: 'Ivory Embroidered Tunic & Structured Blazer',
      designer_credit: 'Salone Loom Studio',
      score: 9.2,
      verdict: 'Sharp, regal tailoring that sets the bar high for Sierra Leonean award show menswear.',
      image_url: '',
    },
  ],
  ambassadors: [
    {
      id: 'amb-1',
      division: 'female',
      title: 'Miss Sierra Leone',
      name: 'Miss Sierra Leone',
      year: '2025 / 2026',
      highlight: 'Representing Sierra Leonean grace, cultural pride, and couture elegance on national and international stages.',
      designer_worn: 'Madam Wokie Couture',
      image_url: '',
    },
    {
      id: 'amb-2',
      division: 'female',
      title: 'Miss World Sierra Leone',
      name: 'Miss World Representative',
      year: '2025 / 2026',
      highlight: 'Showcasing Sierra Leone’s Beauty With a Purpose and iconic country-cloth evening gowns on the Miss World stage.',
      designer_worn: 'Salone Loom Studio',
      image_url: '',
    },
    {
      id: 'amb-f3',
      division: 'female',
      title: 'Miss Universe Sierra Leone',
      name: 'Miss Universe Representative',
      year: '2025 / 2026',
      highlight: 'Carrying Sierra Leonean confidence, high-fashion couture, and national pride onto the Miss Universe runway.',
      designer_worn: 'Madam Wokie Couture',
      image_url: '',
    },
    {
      id: 'amb-f4',
      division: 'female',
      title: 'Miss International Sierra Leone',
      name: 'Miss International Representative',
      year: '2025 / 2026',
      highlight: 'Promoting Sierra Leonean culture, elegance, and diplomatic style at Miss International.',
      designer_worn: 'Salone Loom Studio',
      image_url: '',
    },
    {
      id: 'amb-3',
      division: 'male',
      title: 'Mr. Sierra Leone',
      name: 'Mr. Sierra Leone',
      year: '2025 / 2026',
      highlight: 'Embodying modern Sierra Leonean menswear, fitness, and cultural leadership across West Africa.',
      designer_worn: 'Salone Loom Studio',
      image_url: '',
    },
    {
      id: 'amb-m2',
      division: 'male',
      title: 'Mr. World Sierra Leone',
      name: 'Mr. World Representative',
      year: '2025 / 2026',
      highlight: 'Representing Sierra Leonean athleticism, bespoke tailoring, and charisma on the Mr. World stage.',
      designer_worn: 'Salone Loom Studio',
      image_url: '',
    },
    {
      id: 'amb-m3',
      division: 'male',
      title: 'Mr. Universe Sierra Leone',
      name: 'Mr. Universe Representative',
      year: '2025 / 2026',
      highlight: 'Showcasing Sierra Leonean menswear, physique, and stage presence at Mr. Universe.',
      designer_worn: 'Freetown Street Atelier',
      image_url: '',
    },
    {
      id: 'amb-4',
      division: 'male',
      title: 'Mr. Sierra Leone International',
      name: 'Mr. Sierra Leone International',
      year: '2025 / 2026',
      highlight: 'Carrying Sierra Leone’s fashion identity and tailored craftsmanship to global male pageantry.',
      designer_worn: 'Freetown Street Atelier',
      image_url: '',
    },
  ],
  top10: [
    { id: 't10-1', rank: 1, name: 'Madam Wokie Couture', category: 'Designer', signature_style: 'Luxury Gara & Bridal Couture', score: 9.9, image_url: '' },
    { id: 't10-2', rank: 2, name: 'Drizilik', category: 'Fashionista', signature_style: 'Heritage Afro-Streetwear', score: 9.7, image_url: '' },
    { id: 't10-3', rank: 3, name: 'Fantacee Wiz', category: 'Fashionista', signature_style: 'Regal Cultural Glam', score: 9.6, image_url: '' },
    { id: 't10-4', rank: 4, name: 'Salone Loom Studio', category: 'Designer', signature_style: 'Country Cloth Tailoring', score: 9.5, image_url: '' },
    { id: 't10-5', rank: 5, name: 'Freetown Street Atelier', category: 'Designer', signature_style: 'Stage & Video Costumes', score: 9.4, image_url: '' },
    { id: 't10-6', rank: 6, name: 'Miss Sierra Leone', category: 'Model', signature_style: 'Evening Gown Couture', score: 9.3, image_url: '' },
    { id: 't10-7', rank: 7, name: 'Markmuday', category: 'Fashionista', signature_style: 'Sharp Red-Carpet Menswear', score: 9.2, image_url: '' },
    { id: 't10-8', rank: 8, name: 'Kadiatu Sesay', category: 'Celebrity Stylist', signature_style: 'Editorial & Music Video Looks', score: 9.1, image_url: '' },
    { id: 't10-9', rank: 9, name: 'Mr. Sierra Leone', category: 'Model', signature_style: 'Modern Tailored Suits', score: 9.0, image_url: '' },
    { id: 't10-10', rank: 10, name: 'Lamin Koroma', category: 'Celebrity Stylist', signature_style: 'Afro-Minimalist Luxury', score: 8.9, image_url: '' },
  ],
}
