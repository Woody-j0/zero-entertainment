import AboutServicesBooking from '../../components/AboutServicesBooking'
import { readServicesCatalog } from '../../lib/servicesCatalog'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Services & Booking — Zero Entertainment',
  description:
    'Book Zero Entertainment services: Music Distribution, Website Development, Studio Sessions, Promotion, Interviews & Podcasts, Event Coverage, and Social Media Management.',
}

export default async function ServicesPage() {
  const services = await readServicesCatalog()

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
          padding: '64px 40px 48px',
          borderBottom: '1px solid rgba(26,111,255,0.2)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, fontWeight: 700, marginBottom: 12 }}>
            ZERO ENTERTAINMENT • BOOK OUR SERVICES
          </div>
          <h1 style={{ fontSize: 'clamp(36px, 5vw, 60px)', fontWeight: 800, color: '#fff', margin: '0 0 14px', lineHeight: 1.1 }}>
            Services &amp; Booking
          </h1>
          <p style={{ fontSize: 16, color: '#8ea8c8', maxWidth: 620, margin: '0 auto', lineHeight: 1.7 }}>
            Creative solutions for artists, brands, and events. Explore our service packages below and book directly online.
          </p>
        </div>
      </div>

      <AboutServicesBooking initialServices={services} />
    </div>
  )
}
