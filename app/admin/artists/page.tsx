'use client'

import { useState } from 'react'
import { DataTable } from '../../components/admin/DataTable'
import { Modal } from '../../components/admin/Modal'
import { useAdminData } from '../../hooks/useAdminData'

export default function AdminArtistsPage() {
  const { data: artists, loading, refetch } = useAdminData('/api/artists')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingArtist, setEditingArtist] = useState<any>(null)
  const [formData, setFormData] = useState({ name: '', image_url: '', bio: '', verified: false })

  const handleOpenModal = (artist?: any) => {
    if (artist) {
      setEditingArtist(artist)
      setFormData({ name: artist.name, image_url: artist.image_url || '', bio: artist.bio || '', verified: artist.verified || false })
    } else {
      setEditingArtist(null)
      setFormData({ name: '', image_url: '', bio: '', verified: false })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const method = editingArtist ? 'PATCH' : 'POST'
    const url = editingArtist ? `/api/artists/${editingArtist.id}` : '/api/artists'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    if (res.ok) {
      setIsModalOpen(false)
      refetch()
    } else {
      alert('Failed to save artist')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this artist?')) return
    const res = await fetch(`/api/artists/${id}`, { method: 'DELETE' })
    if (res.ok) refetch()
  }

  const columns = [
    { key: 'name', label: 'NAME' },
    { key: 'verified', label: 'VERIFIED', render: (item: any) => item.verified ? 'Yes' : 'No' },
    { key: 'actions', label: 'ACTIONS', render: (item: any) => (
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => handleOpenModal(item)} style={{ background: 'transparent', border: 'none', color: '#1a6fff', cursor: 'pointer' }}>Edit</button>
        <button onClick={() => handleDelete(item.id)} style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer' }}>Delete</button>
      </div>
    )}
  ]

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: '#fff' }}>Artists</h1>
          <p style={{ fontSize: 14, color: '#9db4d8', margin: '4px 0 0' }}>Manage artist profiles and verifications.</p>
        </div>
        <button onClick={() => handleOpenModal()} style={{
          background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)', color: '#fff', padding: '10px 20px', borderRadius: 14, border: 'none', fontWeight: 700, cursor: 'pointer'
        }}>
          + Add Artist
        </button>
      </div>

      {loading ? <p>Loading...</p> : <DataTable columns={columns} data={artists} />}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingArtist ? 'Edit Artist' : 'New Artist'}>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4' }}>Name</label>
            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #333', background: '#0f2037', color: '#fff' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4' }}>Image URL</label>
            <input value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #333', background: '#0f2037', color: '#fff' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#8698c4' }}>Bio</label>
            <textarea value={formData.bio} onChange={e => setFormData({ ...formData, bio: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #333', background: '#0f2037', color: '#fff' }} rows={4} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={formData.verified} onChange={e => setFormData({ ...formData, verified: e.target.checked })} id="verified" />
            <label htmlFor="verified" style={{ color: '#fff' }}>Verified Artist</label>
          </div>
          <button type="submit" style={{ padding: 14, background: '#1a6fff', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, cursor: 'pointer' }}>
            Save Artist
          </button>
        </form>
      </Modal>
    </div>
  )
}
