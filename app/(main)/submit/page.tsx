'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  DEFAULT_SUBMISSION_SETTINGS,
  SUBMISSION_STREAMING_PLATFORMS,
  type SubmissionSettings,
  type SubmissionStreamingLinks,
} from '../../lib/submissionTypes'

const GENRES = [
  'AFROBEATS',
  'AFROSOUNDS',
  'AFRO-RUDENESS',
  'AFRO-FUSION',
  'SOCA',
  'BUBU',
  'AFRO-POP',
  'HIP-HOP',
  'R&B',
  'DANCEHALL',
  'REGGAE',
  'AMAPIANO',
  'GOSPEL',
  'POP',
  'OTHER',
]

const RELEASE_TYPES = ['Single', 'EP', 'Album', 'Music Video', 'Freestyle']

const PAYMENT_METHODS = ['Orange Money', 'Afrimoney', 'Qmoney', 'Bank Transfer', 'PayPal / Card / Other']

const emptyStreamingLinks: SubmissionStreamingLinks = {
  spotify: '',
  apple_music: '',
  audiomack: '',
  youtube_music: '',
  boomplay: '',
  soundcloud: '',
}

const emptyForm = {
  artistName: '',
  featuring: '',
  trackTitle: '',
  genre: 'AFROBEATS',
  releaseType: 'Single',
  releaseDate: '',
  streamingUrl: '',
  youtubeUrl: '',
  streaming_links: { ...emptyStreamingLinks },
  coverUrl: '',
  email: '',
  whatsapp: '',
  city: 'Freetown',
  bioOrStory: '',
  promotionPackage: DEFAULT_SUBMISSION_SETTINGS.tiers[0].id,
  paymentMethod: 'Orange Money',
  paymentReference: '',
  payerInfo: '',
}

export default function SubmitMusicPage() {
  const [settings, setSettings] = useState<SubmissionSettings>(DEFAULT_SUBMISSION_SETTINGS)
  const [form, setForm] = useState(emptyForm)
  const [confirmedPayment, setConfirmedPayment] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [submittedRef, setSubmittedRef] = useState<{
    id: string
    artistName: string
    trackTitle: string
    promotionPackage: string
    feeLabel: string
    paymentReference?: string
  } | null>(null)
  const [coverBroken, setCoverBroken] = useState(false)

  useEffect(() => {
    fetch('/api/submissions/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.data) {
          setSettings(json.data)
          if (Array.isArray(json.data.tiers) && json.data.tiers.length > 0) {
            setForm((prev) => ({
              ...prev,
              promotionPackage: json.data.tiers[0].id,
            }))
          }
        }
      })
      .catch(() => {})
  }, [])

  const selectedTier =
    settings.tiers.find(
      (t) => t.id === form.promotionPackage || t.title === form.promotionPackage
    ) || settings.tiers[0]

  const requiredFee = settings.requirePayment ? Number(selectedTier?.price) || 0 : 0
  const feeLabel = requiredFee > 0 ? `${settings.currency} ${requiredFee.toLocaleString()}` : 'Free'

  const updateField = (key: keyof typeof emptyForm, value: string) => {
    if (key === 'coverUrl') setCoverBroken(false)
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const updateStreamingLink = (key: keyof SubmissionStreamingLinks, value: string) => {
    setForm((prev) => ({
      ...prev,
      streaming_links: {
        ...prev.streaming_links,
        [key]: value,
      },
    }))
  }

  const copyText = (key: string, text: string) => {
    if (!text) return
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const filledStreamingLinks = Object.values(form.streaming_links)
      .map((u) => (u || '').trim())
      .filter(Boolean)
    const firstStreamingLink = filledStreamingLinks[0] || form.streamingUrl.trim()

    if (
      !form.artistName.trim() ||
      !form.trackTitle.trim() ||
      !firstStreamingLink ||
      !form.email.trim() ||
      !form.whatsapp.trim()
    ) {
      setError(
        'Please complete Artist Name, Track Title, at least one Streaming Link, Email, and WhatsApp number.'
      )
      return
    }

    if (requiredFee > 0) {
      if (!form.paymentMethod.trim() || !form.paymentReference.trim()) {
        setError(
          `A submission fee of ${feeLabel} is required. Please enter your Transaction ID / Payment Reference.`
        )
        return
      }
      if (!confirmedPayment) {
        setError('Please confirm that you have sent the required submission fee.')
        return
      }
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          streamingUrl: firstStreamingLink,
          youtubeUrl: form.streaming_links.youtube_music?.trim() || form.youtubeUrl.trim(),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json.error || 'Unable to submit your release. Please check your details.')
        return
      }
      setSubmittedRef({
        id: json.data?.id || `sub_${Date.now()}`,
        artistName: form.artistName.trim(),
        trackTitle: form.trackTitle.trim(),
        promotionPackage: selectedTier?.title || form.promotionPackage,
        feeLabel,
        paymentReference: form.paymentReference.trim() || undefined,
      })
      setForm({
        ...emptyForm,
        streaming_links: { ...emptyStreamingLinks },
        promotionPackage: settings.tiers[0]?.id || emptyForm.promotionPackage,
      })
      setConfirmedPayment(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setError('Network error while submitting your music. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#f8fafc' }}>
      <style>{`
        .sub-input:focus {
          outline: none;
          border-color: #1a6fff !important;
          box-shadow: 0 0 0 3px rgba(26, 111, 255, 0.16);
        }
        .sub-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr);
          gap: 32px;
          align-items: start;
        }
        @media (max-width: 960px) {
          .sub-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Hero Banner */}
      <section
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(26, 111, 255, 0.22), transparent 55%), linear-gradient(135deg, #070f1e, #0a2a5e)',
          borderBottom: '1px solid rgba(26, 111, 255, 0.22)',
          padding: '72px 24px 56px',
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto', textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(26, 111, 255, 0.14)',
              border: '1px solid rgba(26, 111, 255, 0.35)',
              color: '#60a5fa',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 2.2,
              marginBottom: 18,
            }}
          >
            ZERO ENTERTAINMENT A&amp;R PORTAL
          </div>
          <h1
            style={{
              fontSize: 'clamp(34px, 5vw, 54px)',
              fontWeight: 900,
              lineHeight: 1.08,
              margin: '0 0 16px',
              letterSpacing: '-0.02em',
            }}
          >
            Submit Your Music
          </h1>
          <p
            style={{
              fontSize: 16,
              color: '#94a3b8',
              maxWidth: 660,
              margin: '0 auto 28px',
              lineHeight: 1.6,
            }}
          >
            Get your single, EP, album, or music video published on Zero Entertainment. Select a
            submission tier, complete the required fee, and submit your release for verification.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            {[
              settings.requirePayment
                ? `💳 Starting at ${settings.currency} ${Math.min(
                    ...settings.tiers.map((t) => Number(t.price) || 0)
                  ).toLocaleString()}`
                : '✓ Open Submissions',
              '✓ Orange Money, Afrimoney & Qmoney Accepted',
              '✓ 24–48 Hour Verification & Publishing',
            ].map((pill) => (
              <span
                key={pill}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#cbd5e1',
                  padding: '8px 14px',
                  borderRadius: 999,
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ maxWidth: 1180, margin: '0 auto', padding: '48px 24px 88px' }}>
        {submittedRef ? (
          <div
            style={{
              maxWidth: 680,
              margin: '0 auto',
              background: 'linear-gradient(145deg, rgba(16, 185, 129, 0.1), rgba(7, 15, 30, 0.95))',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              borderRadius: 24,
              padding: 40,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 14 }}>🎧</div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 2,
                color: '#34d399',
                marginBottom: 8,
              }}
            >
              SUBMISSION &amp; PAYMENT DETAILS RECEIVED
            </div>
            <h2 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 12px' }}>
              Your Track Is Queued For Verification
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: 15, lineHeight: 1.6, margin: '0 0 24px' }}>
              <strong>{submittedRef.trackTitle}</strong> by{' '}
              <strong>{submittedRef.artistName}</strong> ({submittedRef.promotionPackage} —{' '}
              <strong>{submittedRef.feeLabel}</strong>) has been received. Once our team verifies
              your payment{submittedRef.paymentReference ? ` (Ref: ${submittedRef.paymentReference})` : ''},
              your release will be eligible for posting on Zero Entertainment.
            </p>
            <div
              style={{
                display: 'inline-block',
                padding: '10px 18px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.12)',
                fontSize: 12,
                color: '#94a3b8',
                marginBottom: 28,
              }}
            >
              Submission ID: <strong style={{ color: '#fff' }}>{submittedRef.id}</strong>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                style={{
                  padding: '12px 22px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                Submit Another Release
              </button>
              <Link
                href="/music"
                style={{
                  padding: '12px 22px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                Explore Music Page
              </Link>
              <Link
                href="/services"
                style={{
                  padding: '12px 22px',
                  borderRadius: 10,
                  border: '1px solid rgba(26,111,255,0.35)',
                  background: 'rgba(26,111,255,0.12)',
                  color: '#60a5fa',
                  fontWeight: 700,
                  fontSize: 14,
                  textDecoration: 'none',
                }}
              >
                View Promo Packages
              </Link>
            </div>
          </div>
        ) : (
          <div className="sub-grid">
            {/* LEFT: Submission Form */}
            <form
              onSubmit={handleSubmit}
              style={{
                background: 'linear-gradient(160deg, rgba(26, 111, 255, 0.06), rgba(7, 15, 30, 0.96))',
                border: '1px solid rgba(26, 111, 255, 0.2)',
                borderRadius: 24,
                padding: '32px 28px',
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              {error && (
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius: 12,
                    background: 'rgba(239, 68, 68, 0.14)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#fca5a5',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              {/* Step 1: Track & Release Details */}
              <div>
                <div style={sectionHeaderStyle}>1. TRACK &amp; RELEASE DETAILS</div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: 14,
                  }}
                >
                  <div>
                    <label style={fieldLabelStyle}>ARTIST / STAGE NAME *</label>
                    <input
                      className="sub-input"
                      value={form.artistName}
                      onChange={(e) => updateField('artistName', e.target.value)}
                      placeholder="e.g. Drizilik"
                      required
                      style={fieldInputStyle}
                    />
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>TRACK / PROJECT TITLE *</label>
                    <input
                      className="sub-input"
                      value={form.trackTitle}
                      onChange={(e) => updateField('trackTitle', e.target.value)}
                      placeholder="e.g. Ashobi"
                      required
                      style={fieldInputStyle}
                    />
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>FEATURING (OPTIONAL)</label>
                    <input
                      className="sub-input"
                      value={form.featuring}
                      onChange={(e) => updateField('featuring', e.target.value)}
                      placeholder="e.g. Kao Denero"
                      style={fieldInputStyle}
                    />
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>GENRE</label>
                    <select
                      className="sub-input"
                      value={form.genre}
                      onChange={(e) => updateField('genre', e.target.value)}
                      style={selectStyle}
                    >
                      {GENRES.map((g) => (
                        <option key={g} value={g} style={{ background: '#071326' }}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>RELEASE TYPE</label>
                    <select
                      className="sub-input"
                      value={form.releaseType}
                      onChange={(e) => updateField('releaseType', e.target.value)}
                      style={selectStyle}
                    >
                      {RELEASE_TYPES.map((t) => (
                        <option key={t} value={t} style={{ background: '#071326' }}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>RELEASE DATE</label>
                    <input
                      type="date"
                      className="sub-input"
                      value={form.releaseDate}
                      onChange={(e) => updateField('releaseDate', e.target.value)}
                      style={fieldInputStyle}
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Streaming & Media Links */}
              <div>
                <div style={sectionHeaderStyle}>2. STREAMING PLATFORM &amp; ARTWORK LINKS</div>
                <p style={{ margin: '-6px 0 12px', fontSize: 12, color: '#94a3b8' }}>
                  Add links from every platform where your song is live (at least one link is required).
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 12,
                    }}
                  >
                    {SUBMISSION_STREAMING_PLATFORMS.map((p) => (
                      <div key={p.key}>
                        <label style={fieldLabelStyle}>
                          {p.icon} {p.label.toUpperCase()}
                        </label>
                        <input
                          type="url"
                          className="sub-input"
                          value={form.streaming_links[p.key] || ''}
                          onChange={(e) => updateStreamingLink(p.key, e.target.value)}
                          placeholder={p.placeholder}
                          style={fieldInputStyle}
                        />
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 14,
                    }}
                  >
                    <div>
                      <label style={fieldLabelStyle}>OTHER DEMO / DOWNLOAD LINK (OPTIONAL)</label>
                      <input
                        type="url"
                        className="sub-input"
                        value={form.streamingUrl}
                        onChange={(e) => updateField('streamingUrl', e.target.value)}
                        placeholder="https://drive.google.com/..."
                        style={fieldInputStyle}
                      />
                    </div>
                    <div>
                      <label style={fieldLabelStyle}>COVER ART / FLYER IMAGE URL (OPTIONAL)</label>
                      <input
                        type="url"
                        className="sub-input"
                        value={form.coverUrl}
                        onChange={(e) => updateField('coverUrl', e.target.value)}
                        placeholder="https://..."
                        style={fieldInputStyle}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Promotion & Fee Tier */}
              <div>
                <div style={sectionHeaderStyle}>3. SELECT SUBMISSION PACKAGE</div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 10,
                  }}
                >
                  {settings.tiers.map((tier) => {
                    const selected =
                      form.promotionPackage === tier.id || form.promotionPackage === tier.title
                    const priceText = settings.requirePayment
                      ? `${settings.currency} ${Number(tier.price || 0).toLocaleString()}`
                      : 'FREE'
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => updateField('promotionPackage', tier.id)}
                        style={{
                          textAlign: 'left',
                          padding: '15px 16px',
                          borderRadius: 14,
                          border: selected
                            ? '1.5px solid #1a6fff'
                            : '1px solid rgba(255,255,255,0.1)',
                          background: selected
                            ? 'rgba(26, 111, 255, 0.16)'
                            : 'rgba(255, 255, 255, 0.02)',
                          color: '#fff',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 6,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              letterSpacing: 1.5,
                              color: selected ? '#60a5fa' : '#64748b',
                            }}
                          >
                            {tier.badge}
                          </span>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 900,
                              color: '#34d399',
                              background: 'rgba(16, 185, 129, 0.14)',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                              padding: '2px 8px',
                              borderRadius: 999,
                            }}
                          >
                            {priceText}
                          </span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>
                          {tier.title}
                        </div>
                        <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.45 }}>
                          {tier.desc}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Step 4: Payment & Verification */}
              {requiredFee > 0 && (
                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.06)',
                    border: '1px solid rgba(16, 185, 129, 0.28)',
                    borderRadius: 18,
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: '#34d399' }}>
                      4. SUBMISSION FEE &amp; PAYMENT VERIFICATION
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 900,
                        color: '#fff',
                        background: 'rgba(16, 185, 129, 0.22)',
                        border: '1px solid rgba(16, 185, 129, 0.45)',
                        padding: '5px 12px',
                        borderRadius: 999,
                      }}
                    >
                      Required Fee: {feeLabel}
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: 13, color: '#cbd5e1', lineHeight: 1.55 }}>
                    {settings.paymentInstructions}
                  </p>

                  {/* Payment Accounts */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                      gap: 10,
                    }}
                  >
                    {settings.orangeMoneyNumber && (
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: 'rgba(249, 115, 22, 0.1)',
                          border: '1px solid rgba(249, 115, 22, 0.35)',
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#fb923c', letterSpacing: 1 }}>
                          ORANGE MONEY
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, margin: '4px 0 2px' }}>
                          {settings.orangeMoneyNumber}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: 11,
                            color: '#cbd5e1',
                          }}
                        >
                          <span>{settings.orangeMoneyName}</span>
                          <button
                            type="button"
                            onClick={() => copyText('om', settings.orangeMoneyNumber)}
                            style={copyBtnStyle}
                          >
                            {copiedKey === 'om' ? 'Copied ✓' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    )}

                    {settings.afrimoneyNumber && (
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: 'rgba(59, 130, 246, 0.1)',
                          border: '1px solid rgba(59, 130, 246, 0.35)',
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#60a5fa', letterSpacing: 1 }}>
                          AFRIMONEY
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, margin: '4px 0 2px' }}>
                          {settings.afrimoneyNumber}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: 11,
                            color: '#cbd5e1',
                          }}
                        >
                          <span>{settings.afrimoneyName}</span>
                          <button
                            type="button"
                            onClick={() => copyText('afri', settings.afrimoneyNumber)}
                            style={copyBtnStyle}
                          >
                            {copiedKey === 'afri' ? 'Copied ✓' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    )}

                    {settings.qmoneyNumber && (
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: 'rgba(168, 85, 247, 0.12)',
                          border: '1px solid rgba(168, 85, 247, 0.38)',
                        }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#c084fc', letterSpacing: 1 }}>
                          QMONEY
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900, margin: '4px 0 2px' }}>
                          {settings.qmoneyNumber}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: 11,
                            color: '#cbd5e1',
                          }}
                        >
                          <span>{settings.qmoneyName}</span>
                          <button
                            type="button"
                            onClick={() => copyText('qm', settings.qmoneyNumber)}
                            style={copyBtnStyle}
                          >
                            {copiedKey === 'qm' ? 'Copied ✓' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {settings.bankDetails && (
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        fontSize: 12,
                        color: '#cbd5e1',
                      }}
                    >
                      <strong>Bank / Other:</strong> {settings.bankDetails}
                    </div>
                  )}

                  {/* Payment Proof Inputs */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                      gap: 12,
                    }}
                  >
                    <div>
                      <label style={fieldLabelStyle}>PAYMENT METHOD *</label>
                      <select
                        className="sub-input"
                        value={form.paymentMethod}
                        onChange={(e) => updateField('paymentMethod', e.target.value)}
                        style={selectStyle}
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m} style={{ background: '#071326' }}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={fieldLabelStyle}>TRANSACTION ID / REFERENCE *</label>
                      <input
                        className="sub-input"
                        value={form.paymentReference}
                        onChange={(e) => updateField('paymentReference', e.target.value)}
                        placeholder="e.g. OM261230.1234.A56789"
                        required
                        style={fieldInputStyle}
                      />
                    </div>
                    <div>
                      <label style={fieldLabelStyle}>SENDER NUMBER / ACCOUNT NAME</label>
                      <input
                        className="sub-input"
                        value={form.payerInfo}
                        onChange={(e) => updateField('payerInfo', e.target.value)}
                        placeholder="e.g. +232 78 ... / John Doe"
                        style={fieldInputStyle}
                      />
                    </div>
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      fontSize: 12,
                      color: '#cbd5e1',
                      cursor: 'pointer',
                      lineHeight: 1.45,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={confirmedPayment}
                      onChange={(e) => setConfirmedPayment(e.target.checked)}
                      style={{ marginTop: 2 }}
                    />
                    <span>
                      I confirm I have sent the required submission fee of <strong>{feeLabel}</strong>{' '}
                      and understand my music is eligible for posting on Zero Entertainment once
                      payment is verified.
                    </span>
                  </label>
                </div>
              )}

              {/* Step 5: Contact & Story */}
              <div>
                <div style={sectionHeaderStyle}>
                  {requiredFee > 0 ? '5' : '4'}. ARTIST CONTACT &amp; PITCH
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: 14,
                    marginBottom: 14,
                  }}
                >
                  <div>
                    <label style={fieldLabelStyle}>EMAIL ADDRESS *</label>
                    <input
                      type="email"
                      className="sub-input"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="artist@email.com"
                      required
                      style={fieldInputStyle}
                    />
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>WHATSAPP NUMBER *</label>
                    <input
                      className="sub-input"
                      value={form.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      placeholder="+232 78 000 000"
                      required
                      style={fieldInputStyle}
                    />
                  </div>
                  <div>
                    <label style={fieldLabelStyle}>CITY / BASE</label>
                    <input
                      className="sub-input"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Freetown, Bo, London..."
                      style={fieldInputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={fieldLabelStyle}>SONG STORY / PRESS PITCH (OPTIONAL)</label>
                  <textarea
                    rows={4}
                    className="sub-input"
                    value={form.bioOrStory}
                    onChange={(e) => updateField('bioOrStory', e.target.value)}
                    placeholder="Tell our editors about the inspiration behind this release, producer credits, or upcoming shows..."
                    style={{ ...fieldInputStyle, resize: 'vertical' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  borderRadius: 12,
                  border: 'none',
                  background: submitting
                    ? 'rgba(26, 111, 255, 0.5)'
                    : 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                  boxShadow: '0 8px 30px rgba(26, 111, 255, 0.35)',
                }}
              >
                {submitting
                  ? 'Submitting to A&R Team...'
                  : requiredFee > 0
                  ? `Submit Music & Payment Proof (${feeLabel}) →`
                  : 'Submit Music to Zero Entertainment →'}
              </button>
            </form>

            {/* RIGHT: Live Preview & Process */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 96 }}>
              {/* Live Release Card Preview */}
              <div
                style={{
                  background: 'linear-gradient(155deg, rgba(15, 29, 56, 0.95), rgba(5, 13, 26, 0.98))',
                  border: '1px solid rgba(26, 111, 255, 0.28)',
                  borderRadius: 22,
                  padding: 22,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 14,
                  }}
                >
                  <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2, color: '#60a5fa' }}>
                    LIVE RELEASE PREVIEW
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: 'rgba(26,111,255,0.18)',
                      color: '#93c5fd',
                    }}
                  >
                    {form.releaseType}
                  </span>
                </div>

                <div
                  style={{
                    aspectRatio: '1 / 1',
                    borderRadius: 16,
                    overflow: 'hidden',
                    background:
                      'radial-gradient(circle at 30% 30%, #1a6fff 0%, #0a2a5e 45%, #040914 100%)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                    position: 'relative',
                  }}
                >
                  {form.coverUrl && !coverBroken ? (
                    <img
                      src={form.coverUrl}
                      alt="Cover art preview"
                      onError={() => setCoverBroken(true)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: 20 }}>
                      <div style={{ fontSize: 44, marginBottom: 8 }}>💿</div>
                      <div style={{ fontSize: 12, color: '#cbd5e1', fontWeight: 700 }}>
                        {form.trackTitle || 'Your Cover Artwork'}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                        Paste a cover URL to preview
                      </div>
                    </div>
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(5, 13, 26, 0.78)',
                      backdropFilter: 'blur(6px)',
                      fontSize: 10,
                      fontWeight: 800,
                      color: '#60a5fa',
                    }}
                  >
                    {form.genre}
                  </span>
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      right: 12,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(16, 185, 129, 0.9)',
                      fontSize: 11,
                      fontWeight: 900,
                      color: '#04140d',
                    }}
                  >
                    {feeLabel}
                  </span>
                </div>

                <div style={{ fontSize: 18, fontWeight: 900, marginBottom: 4 }}>
                  {form.trackTitle.trim() || 'Track Title'}
                </div>
                <div style={{ fontSize: 14, color: '#94a3b8', fontWeight: 600, marginBottom: 12 }}>
                  {form.artistName.trim() || 'Artist Name'}
                  {form.featuring.trim() ? ` ft. ${form.featuring.trim()}` : ''}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 11,
                    color: '#64748b',
                    paddingTop: 12,
                    borderTop: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span>📍 {form.city.trim() || 'Sierra Leone'}</span>
                  <span>{selectedTier?.title || form.promotionPackage}</span>
                </div>
              </div>

              {/* What Happens Next */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 20,
                  padding: 22,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 2,
                    color: '#60a5fa',
                    marginBottom: 14,
                  }}
                >
                  HOW ELIGIBILITY WORKS
                </div>
                {[
                  {
                    step: '01',
                    title: 'Choose Tier & Send Fee',
                    text: 'Select your promotion package and send the exact amount via Orange Money or Afrimoney.',
                  },
                  {
                    step: '02',
                    title: 'Submit Transaction ID',
                    text: 'Enter your Transaction ID & track links so our Admin Desk can confirm payment.',
                  },
                  {
                    step: '03',
                    title: 'Verified & Published',
                    text: 'Once verified, your song is published to Zero Entertainment Music & promoted.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    style={{
                      display: 'flex',
                      gap: 12,
                      marginBottom: 14,
                      alignItems: 'flex-start',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        color: '#60a5fa',
                        background: 'rgba(26,111,255,0.14)',
                        border: '1px solid rgba(26,111,255,0.3)',
                        borderRadius: 8,
                        padding: '4px 8px',
                        flexShrink: 0,
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.45 }}>
                        {item.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

const sectionHeaderStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 2,
  color: '#60a5fa',
  marginBottom: 14,
}

const fieldLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 1,
  color: '#64748b',
  marginBottom: 6,
}

const fieldInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  background: 'rgba(26, 111, 255, 0.06)',
  border: '1px solid rgba(26, 111, 255, 0.2)',
  color: '#fff',
  fontSize: 14,
  fontFamily: 'inherit',
  boxSizing: 'border-box',
}

const selectStyle: React.CSSProperties = {
  ...fieldInputStyle,
  background: '#071326',
}

const copyBtnStyle: React.CSSProperties = {
  padding: '3px 8px',
  borderRadius: 6,
  border: '1px solid rgba(255,255,255,0.2)',
  background: 'rgba(255,255,255,0.08)',
  color: '#fff',
  fontSize: 10,
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
}
