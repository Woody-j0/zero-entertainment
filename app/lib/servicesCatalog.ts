import fs from 'fs/promises'
import path from 'path'
import { DEFAULT_SERVICES, ServiceItem } from './servicesTypes'

export type { ServiceItem, ServicePackage } from './servicesTypes'
export { DEFAULT_SERVICES }

const CATALOG_PATH = path.join(process.cwd(), 'data', 'services-catalog.json')
let memoryCatalog: ServiceItem[] = DEFAULT_SERVICES

export async function readServicesCatalog(): Promise<ServiceItem[]> {
  try {
    const raw = await fs.readFile(CATALOG_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
  } catch {
    // Fall back to memory/defaults
  }
  return memoryCatalog
}

export async function saveServicesCatalog(services: ServiceItem[]): Promise<ServiceItem[]> {
  memoryCatalog = services
  try {
    await fs.mkdir(path.dirname(CATALOG_PATH), { recursive: true })
    await fs.writeFile(CATALOG_PATH, JSON.stringify(services, null, 2), 'utf8')
  } catch {
    // Memory fallback already updated
  }
  return services
}
