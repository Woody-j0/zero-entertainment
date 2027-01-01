'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ADMIN_THEME,
  adminFetch,
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardStyle,
  getAdminToken,
  inputStyle,
  labelStyle,
} from '../_lib/adminClient'
import {
  DEFAULT_SOCIAL_HUB,
  type SocialHubData,
  type SocialHubPost,
  type SocialPlatform,
} from '../../lib/socialHubTypes'

const emptyPost = {
  platform: 'tiktok' as SocialPlatform,
  title: '',
  caption: '',
  thumbnail_url: '',
  post_url: '',
  is_video: true,
  stats_label: 'New Post',
  posted_at: 'Just now',
  published: true,
}

export default function AdminSocialHubPage() {
  const [hub, setHub] = useState<SocialHubData>(DEFAULT_SOCIAL_HUB)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [editingPostId, setEditingPostId] = useState<string | null>(null)
  const [postForm, setPostForm] = useState(emptyPost)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminFetch<{ data: SocialHubData }>('/api/social-hub')
        if (res.data) setHub(res.data)
      } catch (err: any) {
        setError(err.message || 'Failed to load Social Hub settings.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const persistHub = async (nextHub: SocialHubData, msg: string) => {
    setSaving(true)
    setStatusMsg('')
    setError('')
    try {
      const res = await adminFetch<{ data: SocialHubData }>('/api/social-hub', {
        method: 'PUT',
        body: JSON.stringify(nextHub),
      })
      setHub(res.data)
      setStatusMsg(msg)
    } catch (err: any) {
      setError(err.message || 'Failed to save Social Hub.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAccounts = async (e: React.FormEvent) => {
    e.preventDefault()
    await persistHub(hub, 'Connected TikTok, Facebook & YouTube accounts saved!')
  }

  const handleSyncNow = async () => {
    setSyncing(true)
    setStatusMsg('')
    setError('')
    try {
      await adminFetch('/api/social-hub', {
        method: 'PUT',
        body: JSON.stringify(hub),
      })
      const res = await adminFetch<{ data: SocialHubData }>('/api/social-hub/sync', {
        method: 'POST',
      })
      if (res.data) setHub(res.data)
      setStatusMsg('Automatic feeds synced! Latest posts are now live.')
    } catch (err: any) {
      setError(err.message || 'Failed to sync feeds.')
    } finally {
      setSyncing(false)
    }
  }

  const handleThumbUpload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const token = getAdminToken()
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: fd,
      })
      const json = await res.json()
      if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed')
      setPostForm(f => ({ ...f, thumbnail_url: json.url }))
    } catch (err: any) {
      setError(err.message || 'Failed to upload thumbnail.')
    } finally {
      setUploading(false)
    }
  }

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault()
    let nextPosts: SocialHubPost[]
    if (editingPostId) {
      nextPosts = hub.posts.map(p =>
        p.id === editingPostId ? { ...postForm, id: editingPostId } : p
      )
    } else {
      const newPost: SocialHubPost = {
        ...postForm,
        id: `${postForm.platform}-${Date.now()}`,
      }
      nextPosts = [newPost, ...hub.posts]
    }
    await persistHub(
      { ...hub, posts: nextPosts },
      editingPostId ? 'Social post updated!' : 'Post added to Social Hub & Homepage!'
    )
    setEditingPostId(null)
    setPostForm(emptyPost)
  }

  const handleEditPost = (post: SocialHubPost) => {
    setEditingPostId(post.id)
    setPostForm({
      platform: post.platform,
      title: post.title,
      caption: post.caption,
      thumbnail_url: post.thumbnail_url || '',
      post_url: post.post_url || '',
      is_video: Boolean(post.is_video),
      stats_label: post.stats_label || '',
      posted_at: post.posted_at || '',
      published: post.published !== false,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeletePost = async (id: string) => {
    if (!confirm('Remove this social post?')) return
    const nextPosts = hub.posts.filter(p => p.id !== id)
    await persistHub({ ...hub, posts: nextPosts }, 'Social post removed.')
  }

  if (loading) {
    return <div style={{ color: ADMIN_THEME.textMuted }}>Loading Social Hub...</div>
  }

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Social Hub (TikTok, Facebook &amp; YouTube)</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: ADMIN_THEME.textMuted }}>
            Enter your official TikTok, Facebook, and YouTube account URLs — the website automatically syncs and displays them inside scrollable phone feeds.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={handleSyncNow} disabled={syncing} style={btnPrimary}>
            {syncing ? 'Syncing Feeds...' : '↻ Sync Feeds Now'}
          </button>
          <Link href="/social-hub" target="_blank" style={{ ...btnSecondary, textDecoration: 'none' }}>
            View /social-hub ↗
          </Link>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(16,185,129,0.14)',
            border: '1px solid rgba(16,185,129,0.35)',
            color: '#6ee7b7',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}
      {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>{error}</div>}

      {/* Connected Accounts */}
      <form onSubmit={handleSaveAccounts} style={{ ...cardStyle, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Connected Accounts</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={hub.autoSyncEnabled !== false}
              onChange={e => setHub({ ...hub, autoSyncEnabled: e.target.checked })}
            />
            Automatic Feed Sync Enabled
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>TikTok Handle</label>
            <input
              value={hub.tiktokHandle}
              onChange={e => setHub({ ...hub, tiktokHandle: e.target.value })}
              placeholder="@zeroentertainment"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>TikTok Account URL</label>
            <input
              type="url"
              value={hub.tiktokPageUrl}
              onChange={e => setHub({ ...hub, tiktokPageUrl: e.target.value })}
              placeholder="https://www.tiktok.com/@zeroentertainment"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Facebook Page Name</label>
            <input
              value={hub.facebookHandle}
              onChange={e => setHub({ ...hub, facebookHandle: e.target.value })}
              placeholder="Zero Entertainment"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Facebook Page URL</label>
            <input
              type="url"
              value={hub.facebookPageUrl}
              onChange={e => setHub({ ...hub, facebookPageUrl: e.target.value })}
              placeholder="https://www.facebook.com/zeroentertainment"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>YouTube Handle</label>
            <input
              value={hub.youtubeHandle}
              onChange={e => setHub({ ...hub, youtubeHandle: e.target.value })}
              placeholder="@zeroentertainment"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>YouTube Channel URL</label>
            <input
              type="url"
              value={hub.youtubePageUrl}
              onChange={e => setHub({ ...hub, youtubePageUrl: e.target.value })}
              placeholder="https://www.youtube.com/@zeroentertainment"
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
            {hub.lastSyncedAt
              ? `Last synced: ${new Date(hub.lastSyncedAt).toLocaleString()}`
              : 'Auto-sync runs automatically when visitors load the Homepage or /social-hub.'}
          </span>
          <button type="submit" disabled={saving} style={btnPrimary}>
            {saving ? 'Saving...' : 'Save Connected Accounts'}
          </button>
        </div>
      </form>

      {/* Optional Manual / Featured Post */}
      <form onSubmit={handleSavePost} style={{ ...cardStyle, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
            {editingPostId ? 'Edit Social Post / Video' : 'Add Featured / Pinned Post (Optional)'}
          </h2>
          {editingPostId && (
            <button
              type="button"
              onClick={() => {
                setEditingPostId(null)
                setPostForm(emptyPost)
              }}
              style={btnSecondary}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          <div>
            <label style={labelStyle}>Platform</label>
            <select
              value={postForm.platform}
              onChange={e => setPostForm(f => ({ ...f, platform: e.target.value as SocialPlatform }))}
              style={inputStyle}
            >
              <option value="tiktok">TikTok</option>
              <option value="facebook">Facebook</option>
              <option value="youtube">YouTube</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Post / Video Title *</label>
            <input
              required
              value={postForm.title}
              onChange={e => setPostForm(f => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Backstage at Freetown Concert"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Direct Video / Post Link (URL) *</label>
            <input
              required
              type="url"
              value={postForm.post_url}
              onChange={e => setPostForm(f => ({ ...f, post_url: e.target.value }))}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Caption</label>
          <textarea
            rows={2}
            value={postForm.caption}
            onChange={e => setPostForm(f => ({ ...f, caption: e.target.value }))}
            placeholder="Caption shown inside the phone feed..."
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {postForm.thumbnail_url && (
            <img
              src={postForm.thumbnail_url}
              alt="Thumbnail preview"
              style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }}
            />
          )}
          <label style={{ ...btnSecondary, cursor: uploading ? 'wait' : 'pointer' }}>
            {uploading ? 'Uploading...' : 'Upload Thumbnail'}
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={e => handleThumbUpload(e.target.files?.[0])}
              style={{ display: 'none' }}
            />
          </label>
          <input
            value={postForm.thumbnail_url}
            onChange={e => setPostForm(f => ({ ...f, thumbnail_url: e.target.value }))}
            placeholder="Or paste thumbnail URL (https://...)"
            style={{ ...inputStyle, flex: 1, minWidth: 220 }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={postForm.is_video}
              onChange={e => setPostForm(f => ({ ...f, is_video: e.target.checked }))}
            />
            Show Video Play Icon
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={postForm.published}
              onChange={e => setPostForm(f => ({ ...f, published: e.target.checked }))}
            />
            Published
          </label>
          <div style={{ marginLeft: 'auto' }}>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : editingPostId ? 'Update Post' : 'Add Post to Feed'}
            </button>
          </div>
        </div>
      </form>

      {/* Posts List */}
      <div style={{ ...cardStyle, display: 'grid', gap: 10 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Social Hub Feed ({hub.posts.length})</h2>
        {hub.posts.map(post => (
          <div
            key={post.id}
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#061020',
              border: `1px solid ${ADMIN_THEME.borderSubtle}`,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                [{post.platform.toUpperCase()}] {post.title}{' '}
                {post.auto_synced && (
                  <span style={{ fontSize: 11, color: '#6ee7b7', marginLeft: 6 }}>• Auto-Synced</span>
                )}
              </div>
              <div style={{ fontSize: 12, color: ADMIN_THEME.textMuted }}>
                {post.stats_label} • {post.posted_at}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <a
                href={post.post_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...btnSecondary, textDecoration: 'none' }}
              >
                Open ↗
              </a>
              <button type="button" onClick={() => handleEditPost(post)} style={btnSecondary}>
                Edit
              </button>
              <button type="button" onClick={() => handleDeletePost(post.id)} style={btnDanger}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
