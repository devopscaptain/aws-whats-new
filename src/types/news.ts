export interface WhatsNewItem {
  id: string
  title: string
  description: string
  url: string
  publishedAt: string
  topics: string[]
  services: string[]
}

export interface WhatsNewFeed {
  lastUpdated: string
  itemCount: number
  items: WhatsNewItem[]
}

export type TimeRange = 'all' | '7d' | '30d'

export interface Filters {
  query: string
  range: TimeRange
  /** A single day picked in the activity chart, as yyyy-MM-dd */
  day: string | null
  topics: string[]
  services: string[]
}

export const EMPTY_FILTERS: Filters = { query: '', range: 'all', day: null, topics: [], services: [] }
