'use client'

import { useState, useEffect } from 'react'

interface Product {
  id: string
  title: string
  brand: string
  category: string
  price: number
  price_usd?: number
  image_url: string
  description: string
  stock: number
  status: string
  created_at?: string
}

interface OrderItem {
  id: string
  title: string
  price: number
  quantity: number
}

interface Order {
  id: string
  customer_name: string
  email: string
  phone: string
  address: string
  items: OrderItem[]
  total_amount: number
  payment_method: string
  payment_number: string
  transaction_ref: string
  status: string
  created_at: string
}

export default function AdminShopPage() {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  // Product Form Modal State
  const [showProductModal, setShowProductModal] = useState(false)
  const [newProduct, setNewProduct] = useState({
    title: '',
    brand: 'Zero Entertainment',
    category: 'Apparel & Merch',
    price: '',
    price_usd: '',
    image_url: '',
    description: '',
    stock: '20'
  })
  const [savingProduct, setSavingProduct] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    fetchProducts()
    fetchOrders()
  }, [])

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      if (data.data) {
        setProducts(data.data)
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      if (data.data) {
        setOrders(data.data)
      }
    } catch {
      // Ignore
    }
  }

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProduct.title.trim() || !newProduct.price) {
      setFormError('Please enter a product title and price.')
      return
    }

    setSavingProduct(true)
    setFormError('')

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload product.')
      }

      if (data.data) {
        setProducts(prev => [data.data, ...prev])
      }
      setShowProductModal(false)
      setNewProduct({
        title: '',
        brand: 'Zero Entertainment',
        category: 'Apparel & Merch',
        price: '',
        price_usd: '',
        image_url: '',
        description: '',
        stock: '20'
      })
    } catch (err: any) {
      setFormError(err.message || 'Error creating product.')
    } finally {
      setSavingProduct(false)
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' })
      setProducts(prev => prev.filter(p => p.id !== id))
    } catch {
      alert('Failed to delete product')
    }
  }

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      setOrders(prev =>
        prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o))
      )
    } catch {
      alert('Failed to update order status')
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Delete this order record?')) return
    try {
      await fetch(`/api/orders/${orderId}`, { method: 'DELETE' })
      setOrders(prev => prev.filter(o => o.id !== orderId))
    } catch {
      alert('Failed to delete order')
    }
  }

  return (
    <div style={{ display: 'grid', gap: 28, color: '#fff' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, color: '#fff' }}>
            Shop & Brand Management
          </h1>
          <p style={{ fontSize: 14, color: '#9db4d8', margin: '4px 0 0' }}>
            Upload entertainment products, set prices, and verify customer mobile money payments.
          </p>
        </div>

        <button
          onClick={() => setShowProductModal(true)}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
            border: 'none',
            borderRadius: 12,
            color: '#fff',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(26,111,255,0.3)'
          }}
        >
          + Upload New Product
        </button>
      </div>

      {/* Payment info Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(26,111,255,0.08), rgba(10,42,94,0.4))',
        border: '1px solid rgba(26,111,255,0.2)',
        borderRadius: 16,
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 32 }}>📲</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>Configured Mobile Money Payment Gateways</div>
            <div style={{ fontSize: 12, color: '#9db4d8', marginTop: 2 }}>
              Orders are sent directly to customer records with transaction verification codes.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20 }}>
          <div style={{ background: 'rgba(255,140,0,0.12)', border: '1px solid rgba(255,140,0,0.3)', padding: '8px 16px', borderRadius: 10 }}>
            <span style={{ fontSize: 11, color: '#ff9d3b', fontWeight: 700, letterSpacing: 1, display: 'block' }}>ORANGE MONEY</span>
            <strong style={{ fontSize: 14, color: '#fff' }}>+23278659487</strong>
          </div>
          <div style={{ background: 'rgba(0,180,255,0.12)', border: '1px solid rgba(0,180,255,0.3)', padding: '8px 16px', borderRadius: 10 }}>
            <span style={{ fontSize: 11, color: '#56c8ff', fontWeight: 700, letterSpacing: 1, display: 'block' }}>QMONEY</span>
            <strong style={{ fontSize: 14, color: '#fff' }}>+23232445123</strong>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 16 }}>
        <button
          onClick={() => setActiveTab('products')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'products' ? 'rgba(26,111,255,0.15)' : 'transparent',
            border: activeTab === 'products' ? '1px solid rgba(26,111,255,0.3)' : '1px solid transparent',
            borderRadius: 10,
            color: activeTab === 'products' ? '#fff' : '#9db4d8',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          🛒 Products ({products.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'orders' ? 'rgba(26,111,255,0.15)' : 'transparent',
            border: activeTab === 'orders' ? '1px solid rgba(26,111,255,0.3)' : '1px solid transparent',
            borderRadius: 10,
            color: activeTab === 'orders' ? '#fff' : '#9db4d8',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          📋 Customer Orders & Payments ({orders.length})
        </button>
      </div>

      {/* TAB 1: PRODUCTS LIST */}
      {activeTab === 'products' && (
        <div>
          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#9db4d8' }}>Loading products...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
              {products.map(prod => (
                <div key={prod.id} style={{
                  background: 'linear-gradient(135deg, rgba(26,111,255,0.05), rgba(5,13,26,0.95))',
                  border: '1px solid rgba(26,111,255,0.15)',
                  borderRadius: 20,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{ height: 180, overflow: 'hidden', position: 'relative', background: '#0a1628' }}>
                    <img
                      src={prod.image_url}
                      alt={prod.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e: any) => {
                        e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60'
                      }}
                    />
                    <span style={{
                      position: 'absolute', top: 12, left: 12,
                      background: 'rgba(5,13,26,0.85)',
                      border: '1px solid rgba(26,111,255,0.3)',
                      color: '#1a6fff', fontSize: 10, fontWeight: 800,
                      padding: '4px 10px', borderRadius: 8, letterSpacing: 1
                    }}>
                      {prod.brand}
                    </span>
                  </div>

                  <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: 11, color: '#6a8aaa', marginBottom: 4 }}>{prod.category}</div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff', marginBottom: 10 }}>{prod.title}</h3>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#1a6fff' }}>
                          NLe {prod.price}
                        </div>
                        {prod.price_usd && (
                          <div style={{ fontSize: 11, color: '#6a8aaa' }}>${prod.price_usd} USD</div>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeleteProduct(prod.id)}
                        style={{
                          background: 'rgba(255,80,80,0.1)',
                          border: '1px solid rgba(255,80,80,0.3)',
                          color: '#ff8080',
                          padding: '6px 12px',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ORDERS LIST */}
      {activeTab === 'orders' && (
        <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1fr 1.2fr 1.2fr 1fr',
            background: 'rgba(255,255,255,0.03)', padding: '18px 24px',
            color: '#7da8ff', fontSize: 12, letterSpacing: 1, fontWeight: 700
          }}>
            <span>CUSTOMER</span>
            <span>ITEMS ORDERED</span>
            <span>TOTAL PRICE</span>
            <span>PAYMENT METHOD</span>
            <span>STATUS</span>
            <span style={{ textAlign: 'right' }}>ACTIONS</span>
          </div>

          {orders.map(order => (
            <div key={order.id} style={{
              display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1fr 1.2fr 1.2fr 1fr',
              padding: '18px 24px', alignItems: 'center',
              borderTop: '1px solid rgba(255,255,255,0.05)'
            }}>
              <div>
                <span style={{ color: '#fff', fontWeight: 700, display: 'block' }}>{order.customer_name}</span>
                <span style={{ color: '#6a8aaa', fontSize: 12 }}>{order.phone}</span>
                <div style={{ color: '#4a6a8a', fontSize: 11 }}>{order.address}</div>
              </div>

              <div>
                {order.items?.map((item: any, i: number) => (
                  <div key={i} style={{ fontSize: 12, color: '#e8f0ff' }}>
                    • {item.title} (x{item.quantity})
                  </div>
                ))}
              </div>

              <div>
                <span style={{ color: '#1a6fff', fontWeight: 800, fontSize: 16 }}>NLe {order.total_amount}</span>
              </div>

              <div>
                <span style={{
                  display: 'inline-block',
                  background: order.payment_method === 'Orange Money' ? 'rgba(255,140,0,0.15)' : 'rgba(0,180,255,0.15)',
                  border: order.payment_method === 'Orange Money' ? '1px solid rgba(255,140,0,0.3)' : '1px solid rgba(0,180,255,0.3)',
                  color: order.payment_method === 'Orange Money' ? '#ff9d3b' : '#56c8ff',
                  padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, marginBottom: 4
                }}>
                  {order.payment_method} ({order.payment_number})
                </span>
                <div style={{ fontSize: 11, color: '#9db4d8' }}>
                  Ref: <strong style={{ color: '#fff' }}>{order.transaction_ref}</strong>
                </div>
              </div>

              <div>
                <select
                  value={order.status}
                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                  style={{
                    background: '#0a1628',
                    border: '1px solid rgba(26,111,255,0.3)',
                    color: order.status === 'Paid' || order.status === 'Confirmed' ? '#7bff9e' : '#ffe06a',
                    padding: '6px 10px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Paid">Paid / Confirmed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div style={{ textAlign: 'right' }}>
                <button
                  onClick={() => handleDeleteOrder(order.id)}
                  style={{
                    background: 'rgba(255,80,80,0.1)',
                    border: '1px solid rgba(255,80,80,0.3)',
                    color: '#ff8080',
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {orders.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: '#6a8aaa' }}>
              No orders placed yet.
            </div>
          )}
        </div>
      )}

      {/* UPLOAD PRODUCT MODAL */}
      {showProductModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: 20
        }}>
          <div style={{
            background: '#09162a',
            border: '1px solid rgba(26,111,255,0.3)',
            borderRadius: 24,
            width: '100%', maxWidth: 560,
            padding: 32,
            boxShadow: '0 24px 64px rgba(0,0,0,0.8)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#fff', margin: 0 }}>
                Upload Entertainment Brand Item
              </h2>
              <button onClick={() => setShowProductModal(false)} style={{ background: 'none', border: 'none', color: '#6a8aaa', cursor: 'pointer', fontSize: 24 }}>×</button>
            </div>

            {formError && (
              <div style={{ background: 'rgba(255,60,60,0.1)', border: '1px solid rgba(255,60,60,0.3)', borderRadius: 12, padding: 12, marginBottom: 16, color: '#ff8080', fontSize: 13 }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateProduct} style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>PRODUCT TITLE *</label>
                <input
                  value={newProduct.title}
                  onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  placeholder="e.g. Zero Entertainment Hoodie, Artist Cap"
                  style={{
                    width: '100%', padding: '12px 14px', background: '#050d1a',
                    border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>BRAND NAME</label>
                  <input
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                    placeholder="e.g. Zero Clothing, Dis Era"
                    style={{
                      width: '100%', padding: '12px 14px', background: '#050d1a',
                      border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>CATEGORY</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    style={{
                      width: '100%', padding: '12px 14px', background: '#050d1a',
                      border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                    }}
                  >
                    <option value="Apparel & Merch">Apparel & Merch</option>
                    <option value="VIP Tickets & Pass">VIP Tickets & Pass</option>
                    <option value="Music Physical Copies">Music Physical Copies</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>PRICE (LEONES / NLe) *</label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="e.g. 350"
                    style={{
                      width: '100%', padding: '12px 14px', background: '#050d1a',
                      border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>PRICE (USD $)</label>
                  <input
                    type="number"
                    value={newProduct.price_usd}
                    onChange={(e) => setNewProduct({ ...newProduct, price_usd: e.target.value })}
                    placeholder="e.g. 30"
                    style={{
                      width: '100%', padding: '12px 14px', background: '#050d1a',
                      border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>IMAGE URL</label>
                <input
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  style={{
                    width: '100%', padding: '12px 14px', background: '#050d1a',
                    border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>DESCRIPTION</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Describe the product material, design details, sizes available..."
                  rows={3}
                  style={{
                    width: '100%', padding: '12px 14px', background: '#050d1a',
                    border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button
                  type="submit"
                  disabled={savingProduct}
                  style={{
                    flex: 1, padding: '14px', background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                    border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                  }}
                >
                  {savingProduct ? 'Uploading...' : 'Save & Publish Product'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  style={{
                    padding: '14px 20px', background: 'transparent',
                    border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, color: '#fff', fontWeight: 600, fontSize: 14, cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
