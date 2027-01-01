export type CoverageStatus = 'captured' | 'booked'
export type CoverageSetting = 'Outdoor' | 'Indoor' | 'Hybrid'

export interface CoverageItem {
  id: string
  title: string
  category: string
  status: CoverageStatus
  setting: CoverageSetting
  location: string
  event_date: string
  client_name: string
  summary: string
  image_url: string
  video_url: string
  featured: boolean
  published: boolean
  created_at: string
  updated_at?: string
}

export const COVERAGE_CATEGORIES = [
  'Event Coverage',
  'Promotion',
  'Booked Show',
  'Concert / Festival',
  'Outdoor Interview',
  'Behind The Scenes',
]
