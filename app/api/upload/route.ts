import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { requireStaffUser } from '../../lib/authServer'

export const dynamic = 'force-dynamic'

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

export async function POST(req: Request) {
  await requireStaffUser(req)

  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 })
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 400 })
    }

    const origExt = path.extname(file.name || '').toLowerCase()
    const ext = ALLOWED_EXTENSIONS.has(origExt) ? origExt : '.jpg'
    const filename = `team-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')

    await fs.mkdir(uploadDir, { recursive: true })
    const buffer = Buffer.from(await file.arrayBuffer())
    await fs.writeFile(path.join(uploadDir, filename), buffer)

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to upload image.' },
      { status: 500 }
    )
  }
}
