'use client'

import { useState } from 'react'
import DeleteAdButton from './DeleteAdButton'

interface AdInquiry {
  id: string
  company: string
  contactName: string
  email: string
  campaignName: string
  budget: string
  status: 'Pending' | 'Approved' | 'Declined'
  date: string
}

const MOCK_INQUIRIES: AdInquiry[] = [
  {
    id: '1',
    company: 'Orange Sierra Leone',
    contactName: 'Mariama Kamara',
    email: 'm.kamara@orange.sl',
    campaignName: 'Orange Music Festival Sponsorship',
    budget: '$5,000',
    status: 'Pending',
    date: '2026-08-14'
  },
  {
    id: '2',
    company: 'Africell SL',
    contactName: 'John Sisay',
    email: 'j.sisay@africell.sl',
    campaignName: 'Summer Concert Series Ad Banner',
    budget: '$2,500',
    status: 'Approved',
    date: '2026-08-12'
  },
  {
    id: '3',
    company: 'Sierra Leone Brewery',
    contactName: 'David Sesay',
    email: 'd.sesay@slbl.com',
    campaignName: 'Star Beer Weekly Chart Takeover',
    budget: '$4,000',
    status: 'Pending',
    date: '2026-08-10'
  }
]

export default function CommercialAdminPage() {
  const [inquiries, setInquiries] = useState<AdInquiry[]>(MOCK_INQUIRIES)

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: '#fff' }}>Commercial Partnerships</h1>
        <p style={{ fontSize: 14, color: '#9db4d8', margin: '4px 0 0' }}>Manage advertising inquiries, sponsorships, and commercial campaigns.</p>
      </div>

      <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr 1fr 1fr', background: 'rgba(255,255,255,0.03)', padding: '18px 24px', color: '#7da8ff', fontSize: 12, letterSpacing: 1, fontWeight: 700 }}>
          <span>COMPANY</span>
          <span>CAMPAIGN</span>
          <span>BUDGET</span>
          <span>STATUS</span>
          <span>DATE</span>
          <span style={{ textAlign: 'right' }}>ACTIONS</span>
        </div>
        {inquiries.map(inquiry => (
          <div key={inquiry.id} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr 1fr 1fr', padding: '18px 24px', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <div>
              <span style={{ color: '#fff', fontWeight: 600, display: 'block' }}>{inquiry.company}</span>
              <span style={{ color: '#6a8aaa', fontSize: 12 }}>{inquiry.contactName} ({inquiry.email})</span>
            </div>
            <span style={{ color: '#9db4d8', fontSize: 13 }}>{inquiry.campaignName}</span>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>{inquiry.budget}</span>
            <span style={{
              color: inquiry.status === 'Approved' ? '#7bff9e' : inquiry.status === 'Declined' ? '#ff8080' : '#ffe06a',
              fontWeight: 700,
              fontSize: 13
            }}>
              {inquiry.status}
            </span>
            <span style={{ color: '#9db4d8', fontSize: 13 }}>
              {inquiry.date}
            </span>
            <div style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              {inquiry.status === 'Pending' && (
                <>
                  <button
                    onClick={() => {
                      setInquiries(prev => prev.map(item => item.id === inquiry.id ? { ...item, status: 'Approved' } : item))
                    }}
                    style={{
                      background: 'rgba(123,255,158,0.1)', border: '1px solid rgba(123,255,158,0.3)',
                      color: '#7bff9e', padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                      fontSize: 12, fontWeight: 700
                    }}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setInquiries(prev => prev.map(item => item.id === inquiry.id ? { ...item, status: 'Declined' } : item))
                    }}
                    style={{
                      background: 'rgba(255,128,128,0.1)', border: '1px solid rgba(255,128,128,0.3)',
                      color: '#ff8080', padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                      fontSize: 12, fontWeight: 700
                    }}
                  >
                    Decline
                  </button>
                </>
              )}
              <DeleteAdButton
                id={inquiry.id}
                title={inquiry.campaignName}
              />
            </div>
          </div>
        ))}
        {inquiries.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#6a8aaa' }}>
            No advertising inquiries found.
          </div>
        )}
      </div>
    </div>
  )
}