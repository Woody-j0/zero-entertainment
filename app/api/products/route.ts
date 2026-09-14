import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

// Initial default shop items for Sierra Leone Entertainment Brands
export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    title: 'Zero Entertainment Official Heavyweight Hoodie',
    brand: 'Zero Clothing',
    category: 'Apparel & Merch',
    price: 350,
    price_usd: 30,
    image_url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=60',
    description: 'Premium embroidered Salone Entertainment culture hoodie. 100% organic cotton.',
    stock: 25,
    status: 'In Stock',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-2',
    title: 'Salone Music Stars Snapback Cap',
    brand: 'Dis Era Movement',
    category: 'Apparel & Merch',
    price: 180,
    price_usd: 15,
    image_url: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=60',
    description: 'High-quality 3D embroidered snapback cap celebrating Sierra Leone music.',
    stock: 40,
    status: 'In Stock',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-3',
    title: 'Freetown Festival VIP Pass & Merch Pack',
    brand: 'Zero Events',
    category: 'VIP Tickets & Pass',
    price: 750,
    price_usd: 65,
    image_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=60',
    description: 'VIP entry ticket to the upcoming Freetown Music Festival plus exclusive backstage t-shirt & lanyard.',
    stock: 15,
    status: 'In Stock',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod-4',
    title: 'Salone Afrobeats Volume 1 Limited Edition Vinyl',
    brand: 'Zero Music Curation',
    category: 'Music Physical Copies',
    price: 280,
    price_usd: 25,
    image_url: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=60',
    description: 'Collector edition vinyl record featuring top Sierra Leone Afrobeats hit tracks of the year.',
    stock: 10,
    status: 'In Stock',
    created_at: new Date().toISOString()
  }
]

// Global in-memory storage fallback
let inMemoryProducts = [...INITIAL_PRODUCTS]

export async function GET(req: Request) {
  try {
    const { data, error } = await supabaseServer
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data && data.length > 0) {
      return new Response(JSON.stringify({ data }), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })
    }
  } catch {
    // Fall back to in-memory store
  }

  return new Response(JSON.stringify({ data: inMemoryProducts }), {
    status: 200,
    headers: { 'content-type': 'application/json' }
  })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    if (!body.title || !body.price) {
      return new Response(JSON.stringify({ error: 'Title and price are required.' }), {
        status: 400,
        headers: { 'content-type': 'application/json' }
      })
    }

    const payload = {
      id: `prod-${Date.now()}`,
      title: body.title,
      brand: body.brand || 'Zero Entertainment',
      category: body.category || 'Apparel & Merch',
      price: Number(body.price),
      price_usd: body.price_usd ? Number(body.price_usd) : Math.round(Number(body.price) / 12),
      image_url: body.image_url || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60',
      description: body.description || '',
      stock: body.stock !== undefined ? Number(body.stock) : 20,
      status: body.status || 'In Stock',
      created_at: new Date().toISOString()
    }

    try {
      const { data, error } = await supabaseServer.from('products').insert([payload]).select()
      if (!error && data) {
        return new Response(JSON.stringify({ data: data[0] }), {
          status: 201,
          headers: { 'content-type': 'application/json' }
        })
      }
    } catch {
      // Fallback
    }

    inMemoryProducts.unshift(payload)

    return new Response(JSON.stringify({ data: payload }), {
      status: 201,
      headers: { 'content-type': 'application/json' }
    })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || 'Server Error' }), {
      status: 500,
      headers: { 'content-type': 'application/json' }
    })
  }
}
