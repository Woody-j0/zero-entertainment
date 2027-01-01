'use client'

import { useState } from 'react'
import { DEFAULT_SERVICES, ServiceItem } from '../lib/servicesTypes'

const PILLARS = [
  { icon: '🛡️', label: 'Professional Services' },
  { icon: '👥', label: 'Creative Solutions' },
  { icon: '📈', label: 'Real Results' },
  { icon: '💙', label: 'Passion for Entertainment' },
]

export default function AboutServicesBooking({
  initialServices,
}: {
  initialServices?: ServiceItem[]
}) {
  const services = initialServices && initialServices.length > 0 ? initialServices : DEFAULT_SERVICES
  const [selectedServiceId, setSelectedServiceId] = useState(services[0].id)
  const [selectedPackage, setSelectedPackage] = useState(services[0].packages[0]?.label || '')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null)

  const activeService = services.find(s => s.id === selectedServiceId) || services[0]
  const activePackageObj =
    activeService.packages.find(p => p.label === selectedPackage) ||
    activeService.packages[0] || { label: 'Standard', price: 'Custom' }

  const handleSelectService = (service: ServiceItem) => {
    setSelectedServiceId(service.id)
    setSelectedPackage(service.packages[0].label)
    setConfirmedBooking(null)
    const el = document.getElementById('booking-form-section')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleServiceDropdownChange = (id: string) => {
    const svc = services.find(s => s.id === id) || services[0]
    setSelectedServiceId(svc.id)
    setSelectedPackage(svc.packages[0]?.label || '')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          service: activeService.title,
          package_option: activePackageObj.label,
          estimated_fee: activePackageObj.price,
          preferred_date: preferredDate,
          details,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || 'Could not submit booking. Please try again.')
        return
      }
      setConfirmedBooking(json.booking)
      setName('')
      setEmail('')
      setPhone('')
      setPreferredDate('')
      setDetails('')
    } catch {
      setError('Network error while submitting your booking.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Services Summary Section */}
      <section style={{ padding: '80px 40px', background: '#050d1a', borderTop: '1px solid rgba(26,111,255,0.12)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 20,
            }}
          >
            {services.map(service => (
              <div
                key={service.id}
                style={{
                  background: 'linear-gradient(145deg, rgba(26,111,255,0.09), rgba(7,15,30,0.96))',
                  border: '1px solid rgba(26,111,255,0.22)',
                  borderRadius: 20,
                  padding: 26,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 18,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'rgba(26,111,255,0.18)',
                        border: '1px solid rgba(26,111,255,0.35)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        flexShrink: 0,
                      }}
                    >
                      {service.icon}
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: '#fff', margin: 0 }}>
                      {service.title}
                    </h3>
                  </div>

                  <p style={{ fontSize: 13.5, color: '#8ea8c8', lineHeight: 1.65, margin: '0 0 14px' }}>
                    {service.summary}
                  </p>

                  <div style={{ display: 'grid', gap: 6 }}>
                    {service.packages.map(pkg => (
                      <div
                        key={pkg.label}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          padding: '7px 10px',
                          borderRadius: 8,
                          background: 'rgba(5,13,26,0.75)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          fontSize: 12.5,
                        }}
                      >
                        <span style={{ color: '#c8daf5' }}>{pkg.label}</span>
                        <strong style={{ color: '#58a6ff', whiteSpace: 'nowrap' }}>{pkg.price}</strong>
                      </div>
                    ))}
                  </div>

                  {service.note && (
                    <div style={{ fontSize: 11.5, color: '#6a8aaa', marginTop: 8, fontStyle: 'italic' }}>
                      {service.note}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectService(service)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 10,
                    border: '1px solid rgba(26,111,255,0.45)',
                    background: 'rgba(26,111,255,0.14)',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Book {service.title} →
                </button>
              </div>
            ))}
          </div>

          {/* 4 Pillars Bar */}
          <div
            style={{
              marginTop: 28,
              padding: '20px 24px',
              borderRadius: 16,
              background: 'rgba(10,22,40,0.9)',
              border: '1px solid rgba(26,111,255,0.2)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
              gap: 14,
              alignItems: 'center',
            }}
          >
            {PILLARS.map(p => (
              <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 20 }}>{p.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#dceaff' }}>{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Booking Form Section */}
      <section
        id="booking-form-section"
        style={{
          padding: '80px 40px',
          background: '#070f1e',
          borderTop: '1px solid rgba(26,111,255,0.15)',
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 36,
            alignItems: 'start',
          }}
        >
          {/* Left Info */}
          <div>
            <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, fontWeight: 700, marginBottom: 10 }}>
              BOOK NOW
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff', margin: '0 0 14px', lineHeight: 1.15 }}>
              Book. Create. Grow. With Zero Entertainment.
            </h2>
            <p style={{ fontSize: 14.5, color: '#7c99ba', lineHeight: 1.75, marginBottom: 24 }}>
              Select your service and package, tell us about your project or event, and our team will confirm your session right away.
            </p>

            <div
              style={{
                padding: 20,
                borderRadius: 16,
                background: 'rgba(26,111,255,0.08)',
                border: '1px solid rgba(26,111,255,0.25)',
                display: 'grid',
                gap: 10,
                fontSize: 13.5,
                color: '#cfe0ff',
              }}
            >
              <div>
                <strong style={{ color: '#fff' }}>Selected Service:</strong> {activeService.icon} {activeService.title}
              </div>
              <div>
                <strong style={{ color: '#fff' }}>Package:</strong> {activePackageObj.label}
              </div>
              <div>
                <strong style={{ color: '#fff' }}>Listed Rate:</strong>{' '}
                <span style={{ color: '#58a6ff', fontWeight: 800 }}>{activePackageObj.price}</span>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 10, fontSize: 12.5, color: '#8ea8c8' }}>
                Direct Booking Desk: <strong>+232 76 123 456</strong> • <strong>info@zeroentertainment.com</strong>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div
            style={{
              background: '#050d1a',
              border: '1px solid rgba(26,111,255,0.28)',
              borderRadius: 20,
              padding: 28,
              boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
            }}
          >
            {confirmedBooking ? (
              <div style={{ display: 'grid', gap: 14, textAlign: 'center', padding: '16px 8px' }}>
                <div style={{ fontSize: 40 }}>✅</div>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: 0 }}>
                  Booking Request Received!
                </h3>
                <p style={{ fontSize: 14, color: '#8ea8c8', margin: 0, lineHeight: 1.6 }}>
                  Reference ID: <strong style={{ color: '#58a6ff' }}>{confirmedBooking.id}</strong>
                  <br />
                  Service: <strong>{confirmedBooking.service}</strong> ({confirmedBooking.package_option})
                </p>
                <p style={{ fontSize: 13, color: '#6a8aaa', margin: 0 }}>
                  Our team will reach out via WhatsApp/Phone ({confirmedBooking.phone}) shortly to finalize your booking.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  style={{
                    marginTop: 8,
                    padding: '11px 20px',
                    borderRadius: 10,
                    border: 'none',
                    background: '#1a6fff',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: 'pointer',
                  }}
                >
                  Book Another Service
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                      SERVICE *
                    </label>
                    <select
                      value={selectedServiceId}
                      onChange={e => handleServiceDropdownChange(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid rgba(26,111,255,0.3)',
                        background: '#0a1628',
                        color: '#fff',
                        fontSize: 13.5,
                      }}
                    >
                      {services.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                      PACKAGE / OPTION
                    </label>
                    <select
                      value={selectedPackage}
                      onChange={e => setSelectedPackage(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid rgba(26,111,255,0.3)',
                        background: '#0a1628',
                        color: '#fff',
                        fontSize: 13.5,
                      }}
                    >
                      {activeService.packages.map(pkg => (
                        <option key={pkg.label} value={pkg.label}>
                          {pkg.label} — {pkg.price}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                    FULL NAME / ARTIST / BRAND *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Your name or brand"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(26,111,255,0.3)',
                      background: '#0a1628',
                      color: '#fff',
                      fontSize: 13.5,
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                      PHONE / WHATSAPP *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+232 76 123 456"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid rgba(26,111,255,0.3)',
                        background: '#0a1628',
                        color: '#fff',
                        fontSize: 13.5,
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                      EMAIL
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 10,
                        border: '1px solid rgba(26,111,255,0.3)',
                        background: '#0a1628',
                        color: '#fff',
                        fontSize: 13.5,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                    PREFERRED DATE
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={e => setPreferredDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(26,111,255,0.3)',
                      background: '#0a1628',
                      color: '#fff',
                      fontSize: 13.5,
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#8ea8c8', marginBottom: 6 }}>
                    PROJECT / EVENT DETAILS
                  </label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={e => setDetails(e.target.value)}
                    placeholder="Tell us about your song, event location, website goals, or social media pages..."
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(26,111,255,0.3)',
                      background: '#0a1628',
                      color: '#fff',
                      fontSize: 13.5,
                      resize: 'vertical',
                    }}
                  />
                </div>

                {error && (
                  <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: '12px 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    color: '#fff',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(26,111,255,0.35)',
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? 'Submitting Booking...' : 'Confirm Booking Request →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
