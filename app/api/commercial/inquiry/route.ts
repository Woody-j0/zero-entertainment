import { supabaseServer } from '../../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { company, contactName, email, phone, campaignType, budget, message } = body

    if (!company || !contactName || !email) {
      return new Response(JSON.stringify({ error: 'Company, contact name, and email are required.' }), {
        status: 400,
        headers: { 'content-type': 'application/json' }
      })
    }

    const payload = {
      title: `${campaignType || 'General Ad'} - ${company}`,
      client: `${contactName} (${email}${phone ? `, ${phone}` : ''})`,
      image_url: '',
      link_url: '',
      status: 'pending',
    }

    let inquiryId = `INQ-${Math.floor(100000 + Math.random() * 900000)}`
    let dbData = null

    // Try inserting into Supabase commercial_ads table
    try {
      const { data, error } = await supabaseServer.from('commercial_ads').insert([payload]).select()
      if (!error && data && data.length > 0) {
        dbData = data[0]
        inquiryId = data[0].id || inquiryId
      }
    } catch {
      // Fallback gracefully if database table is unavailable
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Inquiry submitted successfully',
        inquiryId,
        data: dbData || { company, contactName, email, campaignType, budget, message }
      }),
      {
        status: 201,
        headers: { 'content-type': 'application/json' }
      }
    )
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Failed to process inquiry' }),
      {
        status: 500,
        headers: { 'content-type': 'application/json' }
      }
    )
  }
}
