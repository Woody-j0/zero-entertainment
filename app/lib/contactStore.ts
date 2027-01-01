import fs from 'fs/promises'
import path from 'path'

export type ContactMessageStatus = 'new' | 'read' | 'replied' | 'archived'

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  status: ContactMessageStatus
  adminNote?: string
  createdAt: string
  updatedAt?: string
}

const CONTACT_PATH = path.join(process.cwd(), 'data', 'contact-messages.json')
let memoryMessages: ContactMessage[] = []

async function writeMessages(list: ContactMessage[]): Promise<void> {
  memoryMessages = list
  try {
    await fs.mkdir(path.dirname(CONTACT_PATH), { recursive: true })
    await fs.writeFile(CONTACT_PATH, JSON.stringify(list, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
}

export async function listContactMessages(): Promise<ContactMessage[]> {
  try {
    const raw = await fs.readFile(CONTACT_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      memoryMessages = parsed
      return parsed
    }
  } catch {
    // Fall back to memory
  }
  return memoryMessages
}

export async function createContactMessage(input: {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
}): Promise<ContactMessage> {
  const list = await listContactMessages()
  const now = new Date().toISOString()
  const item: ContactMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone?.trim() || undefined,
    subject: input.subject?.trim() || 'General Inquiry',
    message: input.message.trim(),
    status: 'new',
    createdAt: now,
  }
  const next = [item, ...list]
  await writeMessages(next)
  return item
}

export async function updateContactMessage(
  id: string,
  patch: { status?: ContactMessageStatus; adminNote?: string }
): Promise<ContactMessage | null> {
  const list = await listContactMessages()
  let updatedItem: ContactMessage | null = null
  const next = list.map((m) => {
    if (m.id !== id) return m
    updatedItem = {
      ...m,
      ...(patch.status ? { status: patch.status } : {}),
      ...(patch.adminNote !== undefined ? { adminNote: patch.adminNote } : {}),
      updatedAt: new Date().toISOString(),
    }
    return updatedItem
  })
  if (!updatedItem) return null
  await writeMessages(next)
  return updatedItem
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  const list = await listContactMessages()
  const next = list.filter((m) => m.id !== id)
  if (next.length === list.length) return false
  await writeMessages(next)
  return true
}
