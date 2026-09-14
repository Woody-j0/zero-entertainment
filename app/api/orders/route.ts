import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

// Initial mock orders for demonstration
export const INITIAL_ORDERS = [
  {
    id: 'ORD-948201',
    customer_name: 'Mohamed Bangura',
    email: 'm.bangura@gmail.com',
    phone: '+232 78 123 456',
    address: '15 Siaka Stevens Street, Freetown',
    items: [
      { id: 'prod-1', title: 'Zero Entertainment Official Heavyweight Hoodie', price: 350, quantity: 1 }
    ],
    total_amount: 350,
    payment_method: 'Orange Money',
    payment_number: '+23278659487',
    transaction_ref: 'ORG-8930214',
    status: 'Paid',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'ORD-721054',
    customer_name: 'Fatu Koroma',
    email: 'fatu.k@yahoo.com',
    phone: '+232 32 987 654',
    address: '8 Wilkinson Road, Freetown',
    items: [
      { id: 'prod-2', title: 'Salone Music Stars Snapback Cap', price: 180, quantity: 2 }
    ],
    total_amount: 360,
    payment_method: 'QMoney',
    payment_number: '+23232445123',
    transaction_ref: 'QMN-4512098',
    status: 'Pending Verification',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  }
]

let inMemoryOrders = [...INITIAL_ORDERS]

export async function GET(req: Request) {
  try {
    const { data, error } = await supabaseServer
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data && data.length > 0) {
      return new Response(JSON.stringify({ data }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })
    }
  } catch {
    // Fallback
  }

  return new Response(JSON.stringify({ data: inMemoryOrders }), {
    status: 200,
    headers: { 'content-type': 'application/json' }
  })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    if (!body.customer_name || !body.phone || !body.items || body.items.length === 0) {
      return new Response(JSON.stringify({ error: 'Customer name, phone number, and items are required.' }), {
        status: 400,
        headers: { 'content-type': 'application/json' }
      })
    }

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`
    
    const payload = {
      id: orderId,
      customer_name: body.customer_name,
      email: body.email || '',
      phone: body.phone,
      address: body.address || 'Freetown, Sierra Leone',
      items: body.items,
      total_amount: Number(body.total_amount) || 0,
      payment_method: body.payment_method || 'Orange Money',
      payment_number: body.payment_method === 'QMoney' ? '+23232445123' : '+23278659487',
      transaction_ref: body.transaction_ref || `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Pending Verification',
      created_at: new Date().toISOString()
    }

    try {
      const { data, error } = await supabaseServer.from('orders').insert([payload]).select()
      if (!error && data) {
        return new Response(JSON.stringify({ success: true, order: data[0] }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        })
      }
    } catch {
      // Fallback
    }

    inMemoryOrders.unshift(payload)

    return new Response(JSON.stringify({ success: true, order: payload }), {
      status: 201,
      headers: { 'content-type': 'application/json' }
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Server error' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    })
  }
}
