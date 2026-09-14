'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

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
}

interface CartItem {
  product: Product
  quantity: number
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('All')
  
  // Shopping Cart & Order Modal
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCheckoutModal, setShowCheckoutModal] = useState(false)
  
  // Order Form State
  const [orderForm, setOrderForm] = useState({
    customer_name: '',
    email: '',
    phone: '',
    address: '',
    payment_method: 'Orange Money',
    transaction_ref: ''
  })
  
  const [submittingOrder, setSubmittingOrder] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState<any>(null)
  const [orderError, setOrderError] = useState('')

  useEffect(() => {
    fetchProducts()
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

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id)
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId))
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta
            return newQty > 0 ? { ...item, quantity: newQty } : null
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!orderForm.customer_name.trim() || !orderForm.phone.trim() || !orderForm.address.trim()) {
      setOrderError('Please fill in your name, phone number, and delivery address.')
      return
    }

    if (!orderForm.transaction_ref.trim()) {
      setOrderError('Please enter your Mobile Money Payment Transaction Ref/ID code after sending funds.')
      return
    }

    setSubmittingOrder(true)
    setOrderError('')

    const orderPayload = {
      customer_name: orderForm.customer_name,
      email: orderForm.email,
      phone: orderForm.phone,
      address: orderForm.address,
      payment_method: orderForm.payment_method,
      transaction_ref: orderForm.transaction_ref,
      total_amount: cartTotal,
      items: cart.map(item => ({
        id: item.product.id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity
      }))
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to place order.')
      }

      setOrderSuccess(data.order)
      setCart([])
      setOrderForm({
        customer_name: '',
        email: '',
        phone: '',
        address: '',
        payment_method: 'Orange Money',
        transaction_ref: ''
      })
    } catch (err: any) {
      setOrderError(err.message || 'Error placing order. Please try again.')
    } finally {
      setSubmittingOrder(false)
    }
  }

  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory)

  const categories = ['All', 'Apparel & Merch', 'VIP Tickets & Pass', 'Music Physical Copies']

  return (
    <div style={{ background: '#050d1a', minHeight: '100vh', color: '#fff' }}>
      <style>{`
        .product-card {
          transition: all 0.3s ease;
        }
        .product-card:hover {
          transform: translateY(-4px);
          border-color: rgba(26,111,255,0.4) !important;
          box-shadow: 0 16px 48px rgba(26,111,255,0.18);
        }
        .btn-action {
          transition: all 0.2s ease;
        }
        .btn-action:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(26,111,255,0.4) !important;
        }
        .input-field:focus {
          outline: none;
          border-color: #1a6fff !important;
          box-shadow: 0 0 0 3px rgba(26,111,255,0.2);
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

        <div style={{ maxWidth: 840, margin: '0 auto', position: 'relative' }}>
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
            ZERO ENTERTAINMENT STORE
          </div>

          <h1 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 800, marginBottom: 20, lineHeight: 1.1 }}>
            <span className="glow-text">Official Salone Merch</span>
            <br />
            <span>& Brand Apparel</span>
          </h1>

          <p style={{ fontSize: 17, color: '#8aa6ca', lineHeight: 1.7, maxWidth: 640, margin: '0 auto 36px' }}>
            Shop official hoodies, snapbacks, concert passes, and music collectibles. Fast delivery across Sierra Leone with instant Orange Money & QMoney checkout.
          </p>

          {/* Cart Floating Bar trigger */}
          {cart.length > 0 && (
            <button
              onClick={() => setShowCheckoutModal(true)}
              className="btn-action"
              style={{
                padding: '14px 32px',
                background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                border: 'none',
                borderRadius: 14,
                color: '#fff',
                fontSize: 15,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 8px 32px rgba(26,111,255,0.5)'
              }}
            >
              🛒 View Cart ({cartTotalItems} items - NLe {cartTotal}) →
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <section style={{ padding: '60px 40px', background: '#050d1a' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          
          {/* Category Filter Pills */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '10px 22px',
                  borderRadius: 14,
                  background: activeCategory === cat ? '#1a6fff' : 'rgba(26,111,255,0.06)',
                  border: activeCategory === cat ? '1px solid #1a6fff' : '1px solid rgba(26,111,255,0.2)',
                  color: activeCategory === cat ? '#fff' : '#6a8aaa',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s ease'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {loading ? (
            <div style={{ padding: 80, textAlign: 'center', color: '#6a8aaa' }}>Loading brand store items...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 32 }}>
              {filteredProducts.map(prod => (
                <div key={prod.id} className="product-card" style={{
                  background: 'linear-gradient(135deg, rgba(26,111,255,0.06), rgba(5,13,26,0.95))',
                  border: '1px solid rgba(26,111,255,0.15)',
                  borderRadius: 24,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{ height: 220, overflow: 'hidden', position: 'relative', background: '#0a1628' }}>
                    <img
                      src={prod.image_url}
                      alt={prod.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e: any) => {
                        e.target.src = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60'
                      }}
                    />
                    <span style={{
                      position: 'absolute', top: 14, left: 14,
                      background: 'rgba(5,13,26,0.85)',
                      border: '1px solid rgba(26,111,255,0.3)',
                      color: '#1a6fff', fontSize: 10, fontWeight: 800,
                      padding: '5px 12px', borderRadius: 10, letterSpacing: 1
                    }}>
                      {prod.brand}
                    </span>
                  </div>

                  <div style={{ padding: 24, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: 11, color: '#6a8aaa', marginBottom: 6, fontWeight: 600 }}>{prod.category}</div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 10, lineHeight: 1.3 }}>{prod.title}</h3>
                    <p style={{ fontSize: 13, color: '#6a8aaa', lineHeight: 1.6, marginBottom: 20 }}>
                      {prod.description}
                    </p>

                    <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(26,111,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: '#1a6fff' }}>
                          NLe {prod.price}
                        </div>
                        {prod.price_usd && (
                          <div style={{ fontSize: 11, color: '#6a8aaa' }}>${prod.price_usd} USD</div>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          addToCart(prod)
                          setShowCheckoutModal(true)
                        }}
                        className="btn-action"
                        style={{
                          padding: '10px 18px',
                          background: 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                          border: 'none',
                          borderRadius: 12,
                          color: '#fff',
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        Order Now →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* CHECKOUT / ORDER MODAL */}
      {showCheckoutModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 2000, padding: 20
        }}>
          <div style={{
            background: '#071224',
            border: '1px solid rgba(26,111,255,0.3)',
            borderRadius: 24,
            width: '100%', maxWidth: 740,
            maxHeight: '90vh', overflowY: 'auto',
            padding: 36,
            boxShadow: '0 24px 64px rgba(0,0,0,0.9)'
          }}>
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: '#fff', margin: 0 }}>
                  Checkout & Payment
                </h2>
                <div style={{ fontSize: 12, color: '#6a8aaa', marginTop: 4 }}>
                  Complete your order via Orange Money or QMoney.
                </div>
              </div>
              <button onClick={() => setShowCheckoutModal(false)} style={{ background: 'none', border: 'none', color: '#6a8aaa', cursor: 'pointer', fontSize: 24 }}>×</button>
            </div>

            {/* SUCCESS VIEW */}
            {orderSuccess ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
                <h3 style={{ fontSize: 26, fontWeight: 800, color: '#26ff6f', marginBottom: 8 }}>
                  Order Placed Successfully!
                </h3>
                <p style={{ fontSize: 15, color: '#b0ffc6', maxWidth: 480, margin: '0 auto 20px', lineHeight: 1.6 }}>
                  Thank you! Your order reference ID is <strong style={{ color: '#fff', textDecoration: 'underline' }}>{orderSuccess.id}</strong>.
                </p>

                <div style={{ background: 'rgba(26,111,255,0.06)', border: '1px solid rgba(26,111,255,0.2)', borderRadius: 16, padding: 20, textAlign: 'left', maxWidth: 460, margin: '0 auto 28px', fontSize: 14 }}>
                  <div style={{ color: '#6a8aaa', fontSize: 11, letterSpacing: 1, fontWeight: 700, marginBottom: 8 }}>ORDER SUMMARY</div>
                  <div style={{ color: '#fff', marginBottom: 4 }}>Customer: <strong>{orderSuccess.customer_name}</strong></div>
                  <div style={{ color: '#fff', marginBottom: 4 }}>Phone: <strong>{orderSuccess.phone}</strong></div>
                  <div style={{ color: '#fff', marginBottom: 4 }}>Total: <strong style={{ color: '#1a6fff' }}>NLe {orderSuccess.total_amount}</strong></div>
                  <div style={{ color: '#fff', marginBottom: 4 }}>Payment Method: <strong>{orderSuccess.payment_method}</strong></div>
                  <div style={{ color: '#fff' }}>Transaction Ref: <strong>{orderSuccess.transaction_ref}</strong></div>
                </div>

                <button
                  onClick={() => {
                    setOrderSuccess(null)
                    setShowCheckoutModal(false)
                  }}
                  style={{
                    padding: '12px 32px', background: '#1a6fff',
                    border: 'none', borderRadius: 10, color: '#fff',
                    fontSize: 14, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div>
                {/* CART ITEMS SUMMARY */}
                <div style={{ marginBottom: 28, background: 'rgba(26,111,255,0.05)', border: '1px solid rgba(26,111,255,0.15)', borderRadius: 16, padding: 20 }}>
                  <div style={{ fontSize: 12, color: '#1a6fff', fontWeight: 800, letterSpacing: 1, marginBottom: 12 }}>YOUR CART</div>
                  {cart.length === 0 ? (
                    <div style={{ fontSize: 14, color: '#6a8aaa' }}>Your cart is empty. Please select an item to purchase.</div>
                  ) : (
                    <div>
                      {cart.map(item => (
                        <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{item.product.title}</div>
                            <div style={{ fontSize: 12, color: '#6a8aaa' }}>NLe {item.product.price} each</div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', background: '#050d1a', border: '1px solid rgba(26,111,255,0.3)', borderRadius: 8 }}>
                              <button onClick={() => updateQuantity(item.product.id, -1)} style={{ background: 'none', border: 'none', color: '#fff', width: 28, height: 28, cursor: 'pointer' }}>-</button>
                              <span style={{ fontSize: 13, fontWeight: 700, paddingLeft: 6, paddingRight: 6 }}>{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.product.id, 1)} style={{ background: 'none', border: 'none', color: '#fff', width: 28, height: 28, cursor: 'pointer' }}>+</button>
                            </div>
                            <div style={{ fontSize: 14, fontWeight: 800, color: '#1a6fff', minWidth: 70, textAlign: 'right' }}>
                              NLe {item.product.price * item.quantity}
                            </div>
                          </div>
                        </div>
                      ))}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 10, borderTop: '1px solid rgba(26,111,255,0.2)', fontSize: 16, fontWeight: 800 }}>
                        <span>TOTAL AMOUNT:</span>
                        <span style={{ color: '#1a6fff', fontSize: 20 }}>NLe {cartTotal}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* MOBILE MONEY INSTRUCTIONS */}
                <div style={{
                  background: 'linear-gradient(135deg, #0a2a5e, #0d1f42)',
                  border: '1px solid rgba(26,111,255,0.3)',
                  borderRadius: 16, padding: 20, marginBottom: 28
                }}>
                  <div style={{ fontSize: 11, color: '#1a6fff', fontWeight: 800, letterSpacing: 2, marginBottom: 12 }}>
                    STEP 1: MAKE PAYMENT TO MOBILE MONEY
                  </div>
                  <p style={{ fontSize: 13, color: '#9db4d8', marginBottom: 16, lineHeight: 1.5 }}>
                    Please send total payment of <strong style={{ color: '#fff' }}>NLe {cartTotal}</strong> to one of our official merchant numbers below:
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div style={{ background: 'rgba(255,140,0,0.12)', border: '1px solid rgba(255,140,0,0.3)', padding: 14, borderRadius: 12 }}>
                      <div style={{ fontSize: 12, color: '#ff9d3b', fontWeight: 800, marginBottom: 4 }}>🍊 ORANGE MONEY</div>
                      <div style={{ fontSize: 18, color: '#fff', fontWeight: 800 }}>+23278659487</div>
                      <div style={{ fontSize: 11, color: '#ffc68c', marginTop: 4 }}>Dial *144# → Transfer Money</div>
                    </div>

                    <div style={{ background: 'rgba(0,180,255,0.12)', border: '1px solid rgba(0,180,255,0.3)', padding: 14, borderRadius: 12 }}>
                      <div style={{ fontSize: 12, color: '#56c8ff', fontWeight: 800, marginBottom: 4 }}>🔵 QMONEY</div>
                      <div style={{ fontSize: 18, color: '#fff', fontWeight: 800 }}>+23232445123</div>
                      <div style={{ fontSize: 11, color: '#a6e5ff', marginTop: 4 }}>Dial *384# → Send Money</div>
                    </div>
                  </div>
                </div>

                {/* CHECKOUT FORM */}
                <form onSubmit={handleCheckoutSubmit} style={{ display: 'grid', gap: 16 }}>
                  <div style={{ fontSize: 11, color: '#1a6fff', fontWeight: 800, letterSpacing: 2 }}>
                    STEP 2: ENTER YOUR DETAILS & PAYMENT TRANSACTION REF
                  </div>

                  {orderError && (
                    <div style={{ background: 'rgba(255,60,60,0.1)', border: '1px solid rgba(255,60,60,0.3)', borderRadius: 10, padding: 12, color: '#ff8080', fontSize: 13 }}>
                      {orderError}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>FULL NAME *</label>
                      <input
                        name="customer_name"
                        value={orderForm.customer_name}
                        onChange={(e) => setOrderForm({ ...orderForm, customer_name: e.target.value })}
                        placeholder="Your name"
                        className="input-field"
                        style={{
                          width: '100%', padding: '12px 14px', background: '#050d1a',
                          border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>PHONE / WHATSAPP *</label>
                      <input
                        name="phone"
                        value={orderForm.phone}
                        onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                        placeholder="+232 78 000 000"
                        className="input-field"
                        style={{
                          width: '100%', padding: '12px 14px', background: '#050d1a',
                          border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>SHIPPING ADDRESS / DELIVERY LOCATION *</label>
                    <input
                      name="address"
                      value={orderForm.address}
                      onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                      placeholder="e.g. 12 Siaka Stevens Street, Freetown"
                      className="input-field"
                      style={{
                        width: '100%', padding: '12px 14px', background: '#050d1a',
                        border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <div>
                      <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>PAYMENT METHOD USED *</label>
                      <select
                        name="payment_method"
                        value={orderForm.payment_method}
                        onChange={(e) => setOrderForm({ ...orderForm, payment_method: e.target.value })}
                        className="input-field"
                        style={{
                          width: '100%', padding: '12px 14px', background: '#050d1a',
                          border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                        }}
                      >
                        <option value="Orange Money">Orange Money (+23278659487)</option>
                        <option value="QMoney">QMoney (+23232445123)</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: 11, color: '#6a8aaa', fontWeight: 700, display: 'block', marginBottom: 6 }}>TRANSACTION REF / CONFIRMATION ID *</label>
                      <input
                        name="transaction_ref"
                        value={orderForm.transaction_ref}
                        onChange={(e) => setOrderForm({ ...orderForm, transaction_ref: e.target.value })}
                        placeholder="e.g. ORG-894102 or QMN-74123"
                        className="input-field"
                        style={{
                          width: '100%', padding: '12px 14px', background: '#050d1a',
                          border: '1px solid rgba(26,111,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 14, boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingOrder || cart.length === 0}
                    className="btn-action"
                    style={{
                      width: '100%', padding: '16px', marginTop: 10,
                      background: submittingOrder ? 'rgba(26,111,255,0.5)' : 'linear-gradient(135deg, #1a6fff, #0a3d9e)',
                      border: 'none', borderRadius: 12,
                      color: '#fff', fontSize: 16, fontWeight: 800,
                      cursor: submittingOrder ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {submittingOrder ? 'Submitting Order...' : `Complete Order (NLe ${cartTotal}) →`}
                  </button>
                </form>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  )
}
