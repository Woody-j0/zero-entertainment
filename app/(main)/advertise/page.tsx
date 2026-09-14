'use client'

import { useState } from 'react'
import Link from 'next/link'

const AD_PACKAGES = [
  {
    id: 'music-promo',
    icon: '🎵',
    title: 'Music Release & Single Promo',
    tag: 'MOST POPULAR',
    desc: 'Target music lovers across Sierra Leone with high-impact single drops, EP/album release banners, and streaming audio links.',
    features: [
      'Top Music & Chart Page Banners',
      'Audio Player Sponsored Placement',
      'Direct Spotify / Audiomack / YouTube Links',
      'Featured Artist & Track Spotlight'
    ],
    defaultBudget: '$300 - $1,000'
  },
  {
    id: 'event-promo',
    icon: '🎤',
    title: 'Concert, Festival & Tour Media Partner',
    tag: 'LIVE EVENTS',
    desc: 'Comprehensive media partnership for live concerts, music festivals, awards, and club tours across Salone.',
    features: [
      'Dedicated Event Page & Ticket Booking Link',
      'Live Event Photo & Video Highlights',
      'Backstage Artist Interview Spotlights',
      'Countdown Banners & Social Blasts'
    ],
    defaultBudget: '$1,000 - $2,500'
  },
  {
    id: 'sponsored-story',
    icon: '📰',
    title: 'Sponsored Entertainment Article',
    tag: 'HIGH IMPACT',
    desc: 'Custom editorial coverage, in-depth interviews, fashion lookbooks, and brand story features on our main news feed.',
    features: [
      'Permanent Feature Story Article',
      'Homepage Main Feed Placement',
      'Newsletter & Push Notification Blast',
      'Social Media Coverage (FB, IG, TikTok)'
    ],
    defaultBudget: '$500 - $1,500'
  },
  {
    id: 'takeover',
    icon: '⚡',
    title: 'Homepage & Music Takeover',
    tag: 'EXCLUSIVE',
    desc: 'Dominant 100% Share-of-Voice takeover of Zero Entertainment header, audio player, background skin, and top hero slots.',
    features: [
      '100% Share of Voice (SOV)',
      'Hero Carousel Banner & Player Ad',
      'Exclusive Header & Side Skin Banners',
      'Maximum Brand & Event Reach'
    ],
    defaultBudget: '$2,500 - $5,000'
  }
]

const STATS = [
  { num: '50K+', label: 'Monthly Salone Entertainment Readers' },
  { num: '150K+', label: 'Monthly Page Views Across Salone Culture' },
  { num: '85%', label: 'Sierra Leone & Diaspora Reach (Freetown, UK, US)' },
  { num: '18-34', label: 'Core Youth & Young Professional Demographic' }
]

const AD_SPECS_PREVIEW = [
  {
    title: 'Header Leaderboard Banner',
    size: '728 x 90 px',
    placement: 'Top of every page, above featured Sierra Leone music & entertainment news',
    devices: 'Desktop & Tablet',
    previewBg: 'linear-gradient(135deg, #1a6fff, #0a2a5e)',
    previewText: '728x90 Header Entertainment Leaderboard Spot'
  },
  {
    title: 'In-Article Native Music & News Ad',
    size: '300 x 250 px',
    placement: 'Embedded within high-readership music reviews, sports, and fashion articles',
    devices: 'All Devices (Mobile Responsive)',
    previewBg: 'linear-gradient(135deg, #0f4c81, #1b2a4a)',
    previewText: '300x250 Native Article Banner Spot'
  },
  {
    title: 'Sidebar Half-Page Sticky Ad',
    size: '300 x 600 px',
    placement: 'Right sidebar alongside Sierra Leone Music Rankings & Trending News',
    devices: 'Desktop',
    previewBg: 'linear-gradient(135deg, #2b1055, #7597de)',
    previewText: '300x600 Half Page Sticky Ad Spot'
  },
  {
    title: 'Mobile Audio Sticky Banner',
    size: '320 x 50 px',
    placement: 'Fixed bottom bar on mobile music streaming and news reader pages',
    devices: 'Mobile Web',
    previewBg: 'linear-gradient(135deg, #008080, #004d4d)',
    previewText: '320x50 Mobile Sticky Audio & Banner Spot'
  }
]

const FAQS = [
  {
    q: 'Can I promote an upcoming Sierra Leone music release or video premiere?',
    a: 'Yes! We specialize in music promotions. Our single & video promo packages include homepage music player banners, top chart spots, and dedicated editorial reviews.'
  },
  {
    q: 'Can Zero Entertainment cover our live concert or event in Freetown or regional towns?',
    a: 'Absolutely! As media partners, our team provides live event photography, social media coverage, ticket booking links, and post-event recap stories.'
  },
  {
    q: 'Can we target specific entertainment categories (Music, Fashion, Sports, Movies)?',
    a: 'Yes! You can choose category-specific placements so your campaign reaches music fans, fashion enthusiasts, or sports followers.'
  },
  {
    q: 'What options exist for corporate brand sponsorships (telecoms, beverages, financial)?',
    a: 'We partner with leading brands for chart sponsorships (e.g. Sierra Leone Music Top 10), homepage takeovers, and custom entertainment video series.'
  },
  {
    q: 'Do you provide performance analytics for ad campaigns?',
    a: 'Yes. At the conclusion of your campaign, we provide a detailed performance report showing total impressions, clicks, CTR, and audience engagement.'
  }
]

export default function AdvertisePage() {
  const [form, setForm] = useState({
    company: '',
    contactName: '',
    email: '',
    phone: '',
    campaignType: 'Music Release & Single Promo',
    budget: '$500 - $1,500',
    message: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [inquiryRef, setInquiryRef] = useState('')
  const [error, setError] = useState('')
  
  // Interactive UI States
  const [activeTab, setActiveTab] = useState(0)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSelectPackage = (pkgTitle: string, defaultBudget: string) => {
    setForm(prev => ({ ...prev, campaignType: pkgTitle, budget: defaultBudget }))
    const formElement = document.getElementById('inquiry-form')
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Client Validation
    if (!form.company.trim() || !form.contactName.trim() || !form.email.trim()) {
      setError('Please fill in required fields: Company / Brand Name, Contact Name, and Email.')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/commercial/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit inquiry.')
      }

      setInquiryRef(data.inquiryId || `INQ-${Math.floor(100000 + Math.random() * 900000)}`)
      setSuccess(true)
      setForm({
        company: '',
        contactName: '',
        email: '',
        phone: '',
        campaignType: 'Music Release & Single Promo',
        budget: '$500 - $1,500',
        message: ''
      })
    } catch (err: any) {
      setError(err.message || 'Failed to submit inquiry. Please try again or email us at ads@zeroentertainment.com.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff' }}>
      <style>{`
        .ad-card {
          transition: all 0.3s ease;
        }
        .ad-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.4) !important;
          box-shadow: 0 16px 48px rgba(26,111,255,0.18);
        }
        .input-field:focus {
          outline: none;
          border-color: #1a6fff !important;
          box-shadow: 0 0 0 3px rgba(26,111,255,0.2);
        }
        .action-btn {
          transition: all 0.25s ease;
        }
        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(26,111,255,0.4) !important;
        }
        .faq-item {
          transition: all 0.2s ease;
        }
        .faq-item:hover {
          background: rgba(26,111,255,0.08) !important;
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .glow-text {
          background: linear-gradient(135deg, #ffffff 0%, #a8c8ff 50%, #1a6fff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
      `}</style>

      {/* Hero Header */}
      <div style={{
        background: 'linear-gradient(135deg, #070f1e 0%, #0a2a5e 100%)',
        padding: '80px 40px',
        borderBottom: '1px solid rgba(26,111,255,0.2)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: '-10%', right: '10%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(26,111,255,0.12) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        
        <div style={{ maxWidth: 880, margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-block',
            padding: '6px 16px',
            background: 'rgba(26,111,255,0.12)',
            border: '1px solid rgba(26,111,255,0.3)',
            borderRadius: 20,
            fontSize: 11,
            fontWeight: 700,
            color: '#1a6fff',
            letterSpacing: 2,
            marginBottom: 20
          }}>
            ADVERTISE ON ZERO ENTERTAINMENT
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, marginBottom: 20, lineHeight: 1.1 }}>
            <span className="glow-text">Reach Sierra Leone’s #1</span>
            <br />
            <span>Entertainment & Music Audience</span>
          </h1>

          <p style={{ fontSize: 17, color: '#8aa6ca', lineHeight: 1.7, maxWidth: 680, margin: '0 auto 40px' }}>
            Promote your music drops, concert tours, brand campaigns, or live events to thousands of passionate fans across Sierra Leone and the global diaspora.
          </p>

          {/* Stats Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 20, maxWidth: 800, margin: '0 auto' }}>
            {STATS.map(stat => (
              <div key={stat.label} style={{
                background: 'rgba(26,111,255,0.06)',
                border: '1px solid rgba(26,111,255,0.15)',
                borderRadius: 16,
                padding: '20px 16px'
              }}>
                <div style={{ fontSize: 26, fontWeight: 800, color: '#1a6fff', marginBottom: 4 }}>{stat.num}</div>
                <div style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 600, letterSpacing: 0.5 }}>{stat.label.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Solutions / Packages */}
      <section style={{ padding: '80px 40px', background: '#070f1e' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8, fontWeight: 700 }}>
              ENTERTAINMENT PROMO PACKAGES
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>
              Designed For Artists, Promoters & Brands
            </h2>
            <p style={{ fontSize: 15, color: '#6a8aaa', maxWidth: 620, margin: '12px auto 0' }}>
              Select an entertainment package below to pre-fill your promotional inquiry form.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {AD_PACKAGES.map(pkg => (
              <div key={pkg.id} className="ad-card" style={{
                background: 'linear-gradient(135deg, rgba(26,111,255,0.06), rgba(5,13,26,0.95))',
                border: '1px solid rgba(26,111,255,0.15)',
                borderRadius: 24,
                padding: 32,
                display: 'flex',
                flexDirection: 'column'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <span style={{ fontSize: 40 }}>{pkg.icon}</span>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: 1,
                    background: 'rgba(26,111,255,0.15)',
                    border: '1px solid rgba(26,111,255,0.3)',
                    color: '#1a6fff',
                    padding: '4px 10px',
                    borderRadius: 12
                  }}>
                    {pkg.tag}
                  </span>
                </div>

                <h3 style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 10 }}>
                  {pkg.title}
                </h3>
                <p style={{ fontSize: 14, color: '#6a8aaa', lineHeight: 1.6, marginBottom: 24 }}>
                  {pkg.desc}
                </p>

                <div style={{ borderTop: '1px solid rgba(26,111,255,0.1)', paddingTop: 20, marginBottom: 24 }}>
                  {pkg.features.map(feat => (
                    <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 13, color: '#b0c4de' }}>
                      <span style={{ color: '#1a6fff', fontWeight: 700 }}>✓</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg.title, pkg.defaultBudget)}
                  className="action-btn"
                  style={{
                    marginTop: 'auto',
                    width: '100%',
                    padding: '12px',
                    background: 'rgba(26,111,255,0.12)',
                    border: '1px solid rgba(26,111,255,0.3)',
                    borderRadius: 12,
                    color: '#1a6fff',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit'
                  }}
                >
                  Book {pkg.title} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Ad Specs & Placement Preview */}
      <section style={{ padding: '80px 40px', background: '#050d1a', borderTop: '1px solid rgba(26,111,255,0.1)' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8, fontWeight: 700 }}>
              ENTERTAINMENT AD FORMATS
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: '#fff' }}>
              Ad Placements & Format Specs
            </h2>
            <p style={{ fontSize: 14, color: '#6a8aaa', marginTop: 8 }}>
              Explore where your banners and music release artwork will appear.
            </p>
          </div>

          {/* Placement Tabs */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 32 }}>
            {AD_SPECS_PREVIEW.map((spec, idx) => (
              <button
                key={spec.title}
                onClick={() => setActiveTab(idx)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 12,
                  background: activeTab === idx ? '#1a6fff' : 'rgba(26,111,255,0.06)',
                  border: activeTab === idx ? '1px solid #1a6fff' : '1px solid rgba(26,111,255,0.2)',
                  color: activeTab === idx ? '#fff' : '#6a8aaa',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s ease'
                }}
              >
                {spec.title}
              </button>
            ))}
          </div>

          {/* Selected Spec Card Preview */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(26,111,255,0.06), rgba(5,13,26,0.95))',
            border: '1px solid rgba(26,111,255,0.2)',
            borderRadius: 24,
            padding: 36,
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr',
            gap: 32,
            alignItems: 'center'
          }}>
            {/* Visual Box Representation */}
            <div style={{
              background: AD_SPECS_PREVIEW[activeTab].previewBg,
              borderRadius: 16,
              height: 200,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              textAlign: 'center',
              boxShadow: '0 12px 36px rgba(0,0,0,0.5)',
              border: '2px dashed rgba(255,255,255,0.3)'
            }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: 1, marginBottom: 8 }}>
                {AD_SPECS_PREVIEW[activeTab].size}
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>
                {AD_SPECS_PREVIEW[activeTab].previewText}
              </div>
            </div>

            {/* Spec Details */}
            <div>
              <div style={{ fontSize: 12, color: '#1a6fff', fontWeight: 800, letterSpacing: 1, marginBottom: 8 }}>
                ENTERTAINMENT AD SPECIFICATION
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 16 }}>
                {AD_SPECS_PREVIEW[activeTab].title}
              </h3>
              
              <div style={{ display: 'grid', gap: 12, fontSize: 14 }}>
                <div>
                  <span style={{ color: '#6a8aaa' }}>Dimensions: </span>
                  <strong style={{ color: '#fff' }}>{AD_SPECS_PREVIEW[activeTab].size}</strong>
                </div>
                <div>
                  <span style={{ color: '#6a8aaa' }}>Placement Location: </span>
                  <strong style={{ color: '#fff' }}>{AD_SPECS_PREVIEW[activeTab].placement}</strong>
                </div>
                <div>
                  <span style={{ color: '#6a8aaa' }}>Device Support: </span>
                  <strong style={{ color: '#fff' }}>{AD_SPECS_PREVIEW[activeTab].devices}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Form + Inquiry Section */}
      <section id="inquiry-form" style={{ padding: '80px 40px', background: '#050d1a' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 48, alignItems: 'start' }}>
            
            {/* Form */}
            <div>
              <div style={{ marginBottom: 32 }}>
                <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8, fontWeight: 700 }}>
                  BOOK AN ENTERTAINMENT CAMPAIGN
                </div>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>
                  Advertising & Partnership Inquiry
                </h2>
                <p style={{ fontSize: 15, color: '#6a8aaa', marginTop: 8 }}>
                  Tell us about your brand, music drop, or event and our entertainment media desk will reach out with rate cards and custom packages.
                </p>
              </div>

              {success && (
                <div style={{
                  background: 'rgba(26,255,111,0.1)',
                  border: '1px solid rgba(26,255,111,0.3)',
                  borderRadius: 20, padding: '24px 28px',
                  marginBottom: 28, color: '#26ff6f',
                  boxShadow: '0 8px 32px rgba(38,255,111,0.15)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ fontSize: 20, fontWeight: 800 }}>✓ Inquiry Submitted Successfully!</div>
                    <button onClick={() => setSuccess(false)} style={{ background: 'none', border: 'none', color: '#26ff6f', cursor: 'pointer', fontSize: 24 }}>×</button>
                  </div>
                  <p style={{ fontSize: 14, color: '#b0ffc6', margin: '0 0 16px', lineHeight: 1.6 }}>
                    Thank you for partnering with Zero Entertainment. Your campaign reference ID is <strong style={{ color: '#fff', textDecoration: 'underline' }}>{inquiryRef}</strong>. Our entertainment sales team will contact you within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    style={{
                      padding: '8px 18px',
                      background: 'rgba(38,255,111,0.15)',
                      border: '1px solid rgba(38,255,111,0.4)',
                      borderRadius: 8,
                      color: '#26ff6f',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              )}

              {error && (
                <div style={{
                  background: 'rgba(255,60,60,0.1)',
                  border: '1px solid rgba(255,60,60,0.3)',
                  borderRadius: 16, padding: '18px 24px',
                  marginBottom: 28, fontSize: 14, color: '#ff8080'
                }}>
                  <strong>Error: </strong> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{
                background: 'linear-gradient(135deg, rgba(26,111,255,0.05), rgba(5,13,26,0.95))',
                border: '1px solid rgba(26,111,255,0.18)',
                borderRadius: 24, padding: 36
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      COMPANY / BRAND / ARTIST *
                    </label>
                    <input
                      name="company"
                      value={form.company}
                      onChange={handleChange}
                      placeholder="e.g. Orange SL, Africell, Artist Name, Event Org"
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      CONTACT PERSON *
                    </label>
                    <input
                      name="contactName"
                      value={form.contactName}
                      onChange={handleChange}
                      placeholder="Full name of manager or contact"
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      EMAIL ADDRESS *
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="booking@artistorbrand.com"
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      PHONE / WHATSAPP
                    </label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+232 77 000 000"
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      CAMPAIGN TYPE
                    </label>
                    <select
                      name="campaignType"
                      value={form.campaignType}
                      onChange={handleChange}
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: '#0a1628',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Music Release & Single Promo">Music Release & Single Promo</option>
                      <option value="Concert, Festival & Tour Media Partner">Concert, Festival & Tour Media Partner</option>
                      <option value="Sponsored Entertainment Article">Sponsored Entertainment Article</option>
                      <option value="Homepage & Music Takeover">Homepage & Music Takeover</option>
                      <option value="Brand Sponsorship / Chart Takeover">Brand Sponsorship / Chart Takeover</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                      ESTIMATED BUDGET
                    </label>
                    <select
                      name="budget"
                      value={form.budget}
                      onChange={handleChange}
                      className="input-field"
                      style={{
                        width: '100%', padding: '14px 16px',
                        background: '#0a1628',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 12, color: '#fff',
                        fontSize: 14, fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Under $500">Under $500</option>
                      <option value="$500 - $1,500">$500 - $1,500</option>
                      <option value="$1,500 - $3,000">$1,500 - $3,000</option>
                      <option value="$3,000 - $5,000">$3,000 - $5,000</option>
                      <option value="$5,000+">$5,000+</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: 28 }}>
                  <label style={{ fontSize: 11, color: '#5a7a9a', display: 'block', marginBottom: 8, fontWeight: 700, letterSpacing: 1 }}>
                    CAMPAIGN GOALS, RELEASE DATES & TIMELINE
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe your music release, event dates, brand goals, audio links, or special promotion requests..."
                    rows={5}
                    className="input-field"
                    style={{
                      width: '100%', padding: '14px 16px',
                      background: 'rgba(26,111,255,0.06)',
                      border: '1px solid rgba(26,111,255,0.2)',
                      borderRadius: 12, color: '#fff',
                      fontSize: 14, fontFamily: 'inherit',
                      resize: 'vertical', boxSizing: 'border-box'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="action-btn"
                  disabled={loading}
                  style={{
                    width: '100%', padding: '16px',
                    background: loading ? 'rgba(26,111,255,0.5)' : 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    border: 'none', borderRadius: 12,
                    color: '#fff', fontSize: 16, fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: '0 4px 20px rgba(26,111,255,0.35)'
                  }}
                >
                  {loading ? 'Submitting Campaign Inquiry...' : 'Submit Advertising Inquiry →'}
                </button>
              </form>
            </div>

            {/* Sidebar Details & FAQ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Direct Media Contact Box */}
              <div style={{
                background: 'linear-gradient(135deg, #0a2a5e, #0d1f42)',
                border: '1px solid rgba(26,111,255,0.3)',
                borderRadius: 24, padding: 32
              }}>
                <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 2, marginBottom: 16, fontWeight: 700 }}>
                  ENTERTAINMENT MEDIA DESK
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>Prefer Direct Contact?</h3>
                <p style={{ fontSize: 14, color: '#8aa6ca', lineHeight: 1.6, marginBottom: 24 }}>
                  Contact our sales and commercial entertainment partnerships team directly to request custom rate decks or discuss artist media partnerships.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 22 }}>📧</span>
                    <div>
                      <div style={{ fontSize: 10, color: '#4a6a8a', letterSpacing: 1 }}>EMAIL</div>
                      <a href="mailto:ads@zeroentertainment.com" style={{ color: '#1a6fff', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>
                        ads@zeroentertainment.com
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span style={{ fontSize: 22 }}>📱</span>
                    <div>
                      <div style={{ fontSize: 10, color: '#4a6a8a', letterSpacing: 1 }}>WHATSAPP / PHONE</div>
                      <div style={{ color: '#e8f0ff', fontSize: 14, fontWeight: 700 }}>+232 77 000 000</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Accordion FAQs */}
              <div style={{
                background: 'rgba(26,111,255,0.04)',
                border: '1px solid rgba(26,111,255,0.12)',
                borderRadius: 24, padding: 32
              }}>
                <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 2, marginBottom: 20, fontWeight: 700 }}>
                  FREQUENTLY ASKED QUESTIONS
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {FAQS.map((faq, idx) => (
                    <div
                      key={faq.q}
                      className="faq-item"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      style={{
                        background: 'rgba(26,111,255,0.04)',
                        border: '1px solid rgba(26,111,255,0.12)',
                        borderRadius: 14,
                        padding: '16px 20px',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: '#fff', margin: 0 }}>
                          {faq.q}
                        </h4>
                        <span style={{ fontSize: 16, color: '#1a6fff', fontWeight: 800 }}>
                          {openFaq === idx ? '−' : '+'}
                        </span>
                      </div>
                      {openFaq === idx && (
                        <p style={{ fontSize: 13, color: '#8aa6ca', lineHeight: 1.6, marginTop: 12, marginBottom: 0 }}>
                          {faq.a}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ padding: '80px 40px', background: '#070f1e', borderTop: '1px solid rgba(26,111,255,0.15)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>Ready to amplify your music & brand?</h2>
          <p style={{ fontSize: 16, color: '#6a8aaa', marginBottom: 32, maxWidth: 580, margin: '0 auto 32px' }}>
            Join leading Sierra Leonean artists, event organizers, and top brands reaching our vibrant entertainment community every day.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Link href="/contact" className="action-btn" style={{
              padding: '14px 32px',
              background: '#1a6fff',
              borderRadius: 12,
              color: '#fff',
              fontSize: 14,
              fontWeight: 700,
              textDecoration: 'none'
            }}>
              Contact Our Media Team →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
