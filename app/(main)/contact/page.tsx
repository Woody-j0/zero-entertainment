'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const CONTACT_OPTIONS = [
  {
    icon: '🎵',
    title: 'Submit Music',
    desc: 'Want to get your music featured on Zero Entertainment?',
    href: '/submit',
    subject: 'Music Submission',
    label: 'Submit Now',
    secondaryHref: '/services',
    secondaryLabel: 'Distribution Packages',
  },
  {
    icon: '📰',
    title: 'Press & Media',
    desc: 'Media inquiries, interviews and press releases.',
    subject: 'Press & Media',
    label: 'Send Inquiry',
    useMailto: true,
    secondaryLabel: 'Email Us Directly',
  },
  {
    icon: '💼',
    title: 'Advertising',
    desc: 'Reach thousands of Sierra Leoneans through our platform.',
    subject: 'Advertising',
    label: 'Get In Touch',
    useMailto: true,
    secondaryLabel: 'Email Ads Team',
  },
  {
    icon: '🤝',
    title: 'Partnerships',
    desc: 'Interested in partnering with Zero Entertainment?',
    subject: 'Partnership',
    label: 'Partner With Us',
    useMailto: true,
    secondaryLabel: 'Email Directly',
  },
]

const SOCIALS = [
  { icon: '👍', name: 'Facebook', handle: '@ZeroEntertainmentSL', color: '#1877f2' },
  { icon: '📸', name: 'Instagram', handle: '@zeroslentertainment', color: '#e1306c' },
  { icon: '🎵', name: 'TikTok', handle: '@zeroentertainmentsl', color: '#ff0050' },
  { icon: '▶', name: 'YouTube', handle: 'Zero Entertainment SL', color: '#ff0000' },
]

export default function ContactPage() {
  const formSectionRef = useRef<HTMLDivElement | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [findUs, setFindUs] = useState({
    location: 'Freetown, Sierra Leone',
    contactEmail: 'info@zeroentertainment.sl',
    contactPhone: '+232 78 659 487',
    facebookUrl: 'https://www.facebook.com/share/1KjagMLLZb/?mibextid=wwXIfr',
    instagramUrl: 'https://instagram.com',
    tiktokUrl: 'https://tiktok.com',
    youtubeUrl: 'https://youtube.com',
  })

  useEffect(() => {
    fetch('/api/site-settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data) {
          setFindUs((prev) => ({
            location: json.data.location || prev.location,
            contactEmail: json.data.contactEmail || prev.contactEmail,
            contactPhone: json.data.contactPhone || prev.contactPhone,
            facebookUrl: json.data.facebookUrl || prev.facebookUrl,
            instagramUrl: json.data.instagramUrl || prev.instagramUrl,
            tiktokUrl: json.data.tiktokUrl || prev.tiktokUrl,
            youtubeUrl: json.data.youtubeUrl || prev.youtubeUrl,
          }))
        }
      })
      .catch(() => {})
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const selectOptionAndScroll = (subject: string) => {
    setForm((prev) => ({ ...prev, subject }))
    setSuccess(false)
    setError('')
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setTimeout(() => {
      nameInputRef.current?.focus()
    }, 450)
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please fill in your name, email and message.')
      return
    }
    setLoading(true)
    setError('')
    setSuccess(false)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: form.subject || 'General Inquiry',
          message: form.message,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json.error || 'Failed to send message. Please try again.')
        return
      }
      setSuccess(true)
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      setError('Network error while sending message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const whatsappNumber = findUs.contactPhone.replace(/[^\d]/g, '')
  const whatsappUrl = whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(findUs.location)}`

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh' }}>
      <style>{`
        .input-field:focus {
          outline: none;
          border-color: #1a6fff !important;
          box-shadow: 0 0 0 3px rgba(26,111,255,0.15);
        }
        .contact-card {
          transition: all 0.3s ease;
        }
        .contact-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.4) !important;
          box-shadow: 0 16px 48px rgba(26,111,255,0.15);
        }
        .social-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .social-card:hover {
          transform: translateY(-3px);
          border-color: rgba(26,111,255,0.4) !important;
        }
        .submit-btn {
          transition: all 0.25s ease;
        }
        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(26,111,255,0.5) !important;
        }
        .contact-main-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 48px;
        }
        @media (max-width: 900px) {
          .contact-main-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }
      `}</style>

      {/* Page Header */}
      <div
        className="ze-section"
        style={{
          background: 'linear-gradient(135deg, #070f1e, #0a2a5e)',
          borderBottom: '1px solid rgba(26,111,255,0.2)',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 16 }}>
            GET IN TOUCH
          </div>
          <h1 className="ze-page-title" style={{ fontSize: 52, fontWeight: 800, color: '#fff', marginBottom: 16 }}>
            Contact Us
          </h1>
          <p style={{ fontSize: 16, color: '#6a8aaa', maxWidth: 500, margin: '0 auto' }}>
            Have a question, story tip, or want to work with us? We would love to hear from you.
          </p>
        </div>
      </div>

      {/* Contact Options */}
      <section className="ze-section" style={{ background: '#070f1e' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8 }}>
              HOW CAN WE HELP
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>
              What Are You Looking For?
            </h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 20,
            }}
          >
            {CONTACT_OPTIONS.map((option) => (
              <div
                key={option.title}
                className="contact-card"
                style={{
                  background: 'linear-gradient(135deg, rgba(26,111,255,0.06), rgba(5,13,26,0.9))',
                  border: '1px solid rgba(26,111,255,0.12)',
                  borderRadius: 20,
                  padding: 28,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 36, marginBottom: 16 }}>{option.icon}</div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
                    {option.title}
                  </h3>
                  <p style={{ fontSize: 13, color: '#6a8aaa', lineHeight: 1.6, marginBottom: 20 }}>
                    {option.desc}
                  </p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                  {'href' in option && option.href ? (
                    <Link
                      href={option.href}
                      style={{
                        display: 'inline-block',
                        padding: '10px 20px',
                        background: 'rgba(26,111,255,0.15)',
                        border: '1px solid rgba(26,111,255,0.3)',
                        borderRadius: 8,
                        color: '#1a6fff',
                        fontSize: 12,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      {option.label} →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectOptionAndScroll(option.subject)}
                      style={{
                        display: 'inline-block',
                        padding: '10px 20px',
                        background: 'rgba(26,111,255,0.15)',
                        border: '1px solid rgba(26,111,255,0.3)',
                        borderRadius: 8,
                        color: '#1a6fff',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {option.label} →
                    </button>
                  )}
                  {option.useMailto && (
                    <a
                      href={`mailto:${findUs.contactEmail}?subject=${encodeURIComponent(option.subject)}`}
                      style={{
                        fontSize: 11,
                        color: '#6a8aaa',
                        textDecoration: 'underline',
                      }}
                    >
                      {option.secondaryLabel}
                    </a>
                  )}
                  {option.secondaryHref && (
                    <Link
                      href={option.secondaryHref}
                      style={{
                        fontSize: 11,
                        color: '#6a8aaa',
                        textDecoration: 'underline',
                      }}
                    >
                      {option.secondaryLabel}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form + Social */}
      <section
        id="contact-form"
        ref={formSectionRef}
        className="ze-section"
        style={{ background: '#050d1a' }}
      >
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div className="contact-main-grid">
            {/* Form */}
            <div>
              <div style={{ marginBottom: 36 }}>
                <div style={{ fontSize: 11, color: '#1a6fff', letterSpacing: 3, marginBottom: 8 }}>
                  SEND A MESSAGE
                </div>
                <h2 style={{ fontSize: 36, fontWeight: 800, color: '#fff' }}>
                  Drop Us A Line
                </h2>
              </div>

              {success && (
                <div
                  style={{
                    background: 'rgba(26,255,111,0.1)',
                    border: '1px solid rgba(26,255,111,0.3)',
                    borderRadius: 12,
                    padding: '16px 20px',
                    marginBottom: 24,
                    fontSize: 14,
                    color: '#26ff6f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>Message sent successfully! Our team has received it and will get back to you soon.</span>
                  <button
                    type="button"
                    onClick={() => setSuccess(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#26ff6f',
                      cursor: 'pointer',
                      fontSize: 16,
                    }}
                  >
                    ×
                  </button>
                </div>
              )}

              {error && (
                <div
                  style={{
                    background: 'rgba(255,60,60,0.1)',
                    border: '1px solid rgba(255,60,60,0.3)',
                    borderRadius: 12,
                    padding: '16px 20px',
                    marginBottom: 24,
                    fontSize: 14,
                    color: '#ff8080',
                  }}
                >
                  {error}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                style={{
                  background: 'linear-gradient(135deg, rgba(26,111,255,0.05), rgba(5,13,26,0.9))',
                  border: '1px solid rgba(26,111,255,0.15)',
                  borderRadius: 20,
                  padding: 36,
                }}
              >
                {/* Name + Email */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 16,
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: '#4a6a8a',
                        display: 'block',
                        marginBottom: 8,
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                    >
                      YOUR NAME *
                    </label>
                    <input
                      ref={nameInputRef}
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="input-field"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 10,
                        color: '#fff',
                        fontSize: 14,
                        fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: '#4a6a8a',
                        display: 'block',
                        marginBottom: 8,
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                    >
                      EMAIL ADDRESS *
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className="input-field"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 10,
                        color: '#fff',
                        fontSize: 14,
                        fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                {/* Phone + Subject */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 16,
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: '#4a6a8a',
                        display: 'block',
                        marginBottom: 8,
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                    >
                      PHONE / WHATSAPP (OPTIONAL)
                    </label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+232 78 000 000"
                      className="input-field"
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        background: 'rgba(26,111,255,0.06)',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 10,
                        color: '#fff',
                        fontSize: 14,
                        fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: 11,
                        color: '#4a6a8a',
                        display: 'block',
                        marginBottom: 8,
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                    >
                      SUBJECT
                    </label>
                    <select
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      className="input-field"
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        background: '#0a1628',
                        border: '1px solid rgba(26,111,255,0.2)',
                        borderRadius: 10,
                        color: '#fff',
                        fontSize: 14,
                        fontFamily: 'inherit',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="">Select a subject...</option>
                      <option value="Music Submission">Music Submission</option>
                      <option value="Press & Media">Press and Media</option>
                      <option value="Advertising">Advertising</option>
                      <option value="Partnership">Partnership</option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Report an Issue">Report an Issue</option>
                    </select>
                  </div>
                </div>

                {/* Message */}
                <div style={{ marginBottom: 28 }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: '#4a6a8a',
                      display: 'block',
                      marginBottom: 8,
                      fontWeight: 700,
                      letterSpacing: 1,
                    }}
                  >
                    MESSAGE *
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    rows={6}
                    className="input-field"
                    required
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      background: 'rgba(26,111,255,0.06)',
                      border: '1px solid rgba(26,111,255,0.2)',
                      borderRadius: 10,
                      color: '#fff',
                      fontSize: 14,
                      fontFamily: 'inherit',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: loading
                      ? 'rgba(26,111,255,0.5)'
                      : 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    border: 'none',
                    borderRadius: 10,
                    color: '#fff',
                    fontSize: 15,
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: '0 4px 20px rgba(26,111,255,0.3)',
                  }}
                >
                  {loading ? 'Sending...' : 'Send Message →'}
                </button>
              </form>
            </div>

            {/* Side Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Location */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #0a2a5e, #0d1f42)',
                  border: '1px solid rgba(26,111,255,0.3)',
                  borderRadius: 20,
                  padding: 28,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: '#1a6fff',
                    letterSpacing: 2,
                    marginBottom: 20,
                    fontWeight: 700,
                  }}
                >
                  FIND US
                </div>
                {[
                  {
                    icon: '📍',
                    label: 'Location',
                    value: findUs.location,
                    href: mapsUrl,
                    external: true,
                  },
                  {
                    icon: '📧',
                    label: 'Email',
                    value: findUs.contactEmail,
                    href: `mailto:${findUs.contactEmail}`,
                  },
                  {
                    icon: '📱',
                    label: 'WhatsApp',
                    value: findUs.contactPhone,
                    href: whatsappUrl,
                    external: true,
                  },
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
                    <span style={{ fontSize: 20 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 10, color: '#3a6a9a', letterSpacing: 1, marginBottom: 2 }}>
                        {item.label.toUpperCase()}
                      </div>
                      {item.href ? (
                        <a
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          style={{
                            fontSize: 13,
                            color: '#e8f0ff',
                            fontWeight: 500,
                            textDecoration: 'none',
                          }}
                        >
                          {item.value}
                        </a>
                      ) : (
                        <div style={{ fontSize: 13, color: '#e8f0ff', fontWeight: 500 }}>
                          {item.value}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Social Media */}
              <div
                style={{
                  background: 'rgba(26,111,255,0.05)',
                  border: '1px solid rgba(26,111,255,0.12)',
                  borderRadius: 20,
                  padding: 28,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: '#1a6fff',
                    letterSpacing: 2,
                    marginBottom: 20,
                    fontWeight: 700,
                  }}
                >
                  FOLLOW US
                </div>
                {SOCIALS.map((social) => {
                  const href =
                    social.name === 'Facebook'
                      ? findUs.facebookUrl
                      : social.name === 'Instagram'
                      ? findUs.instagramUrl
                      : social.name === 'TikTok'
                      ? findUs.tiktokUrl
                      : findUs.youtubeUrl
                  return (
                    <a
                      key={social.name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-card"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        padding: '12px 0',
                        borderBottom: '1px solid rgba(26,111,255,0.08)',
                        textDecoration: 'none',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: `${social.color}22`,
                          border: `1px solid ${social.color}44`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 18,
                        }}
                      >
                        {social.icon}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#e8f0ff' }}>
                          {social.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#3a6a9a' }}>{social.handle}</div>
                      </div>
                    </a>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
