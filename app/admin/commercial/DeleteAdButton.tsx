'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DeleteAdButton({ id, title }: { id: string; title: string }) {
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm) {
      setConfirm(true)
      return
    }

    setLoading(true)
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('zeroAdminToken') || ''
        : ''

    try {
      const res = await fetch(`/api/commercial/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to delete')
      router.refresh()
    } catch (err: any) {
      alert(err.message || 'Failed to delete ad submission.')
      setConfirm(false)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => setConfirm(false)

  if (confirm) {
    return (
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <button
          onClick={handleDelete}
          disabled={loading}
          style={{
            background: 'rgba(255,60,60,0.18)',
            border: '1px solid rgba(255,60,60,0.5)',
            color: '#ff6060',
            padding: '5px 10px',
            borderRadius: 8,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {loading ? '...' : '✓ Confirm'}
        </button>
        <button
          onClick={handleCancel}
          disabled={loading}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#6a8aaa',
            padding: '5px 10px',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      title={`Delete ad: ${title}`}
      style={{
        background: 'rgba(255,60,60,0.08)',
        border: '1px solid rgba(255,60,60,0.25)',
        color: '#ff6060',
        padding: '5px 12px',
        borderRadius: 8,
        cursor: loading ? 'not-allowed' : 'pointer',
        fontSize: 11,
        fontWeight: 700,
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => {
        if (!loading) {
          e.currentTarget.style.background = 'rgba(255,60,60,0.15)'
        }
      }}
      onMouseLeave={e => {
        if (!loading) {
          e.currentTarget.style.background = 'rgba(255,60,60,0.08)'
        }
      }}
    >
      Delete
    </button>
  )
}