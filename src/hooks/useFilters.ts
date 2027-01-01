import { useCallback, useEffect, useMemo, useState } from 'react'
import Fuse, { type IFuseOptions } from 'fuse.js'
import { EMPTY_FILTERS, type Filters, type TimeRange, type WhatsNewItem } from '../types/news'
import { dayKey, withinDays } from '../utils/dateUtils'

const FUSE_OPTIONS: IFuseOptions<WhatsNewItem> = {
  threshold: 0.3,
  ignoreLocation: true,
  keys: [
    { name: 'title', weight: 3 },
    { name: 'services', weight: 2 },
    { name: 'topics', weight: 1 },
    { name: 'description', weight: 1 },
  ],
}

const RANGES: TimeRange[] = ['all', '7d', '30d']

// Filters live in the URL so a filtered view can be bookmarked or shared
function readUrl(): Filters {
  const p = new URLSearchParams(window.location.search)
  const range = p.get('range') as TimeRange
  const day = p.get('day')
  return {
    query: p.get('q') ?? '',
    range: RANGES.includes(range) ? range : 'all',
    day: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null,
    topics: p.getAll('topic'),
    services: p.getAll('service'),
  }
}

function writeUrl(f: Filters) {
  const p = new URLSearchParams()
  if (f.query) p.set('q', f.query)
  if (f.range !== 'all') p.set('range', f.range)
  if (f.day) p.set('day', f.day)
  f.topics.forEach((t) => p.append('topic', t))
  f.services.forEach((s) => p.append('service', s))
  const qs = p.toString()
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
}

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

function countBy(items: WhatsNewItem[], key: 'topics' | 'services') {
  const counts = new Map<string, number>()
  for (const item of items) for (const v of item[key]) counts.set(v, (counts.get(v) ?? 0) + 1)
  return counts
}

export function useFilters(items: WhatsNewItem[]) {
  const [filters, setFilters] = useState<Filters>(readUrl)

  useEffect(() => writeUrl(filters), [filters])

  const fuse = useMemo(() => new Fuse(items, FUSE_OPTIONS), [items])

  const searched = useMemo(() => {
    const q = filters.query.trim()
    if (!q) return items
    // Keep the feed in date order; search only decides what matches
    const hits = new Set(fuse.search(q).map((r) => r.item.id))
    return items.filter((i) => hits.has(i.id))
  }, [fuse, items, filters.query])

  const inTime = useCallback(
    (i: WhatsNewItem) => {
      if (filters.day) return dayKey(i.publishedAt) === filters.day
      if (filters.range === '7d') return withinDays(i.publishedAt, 7)
      if (filters.range === '30d') return withinDays(i.publishedAt, 30)
      return true
    },
    [filters.day, filters.range]
  )
  const inTopics = useCallback(
    (i: WhatsNewItem) => filters.topics.length === 0 || filters.topics.some((t) => i.topics.includes(t)),
    [filters.topics]
  )
  const inServices = useCallback(
    (i: WhatsNewItem) => filters.services.length === 0 || filters.services.some((s) => i.services.includes(s)),
    [filters.services]
  )

  // Each count ignores its own filter, so it shows what picking that option would add
  const topicCounts = useMemo(() => countBy(searched.filter((i) => inTime(i) && inServices(i)), 'topics'), [searched, inTime, inServices])
  const serviceCounts = useMemo(() => countBy(searched.filter((i) => inTime(i) && inTopics(i)), 'services'), [searched, inTime, inTopics])
  const chartItems = useMemo(() => searched.filter((i) => inTopics(i) && inServices(i)), [searched, inTopics, inServices])
  const results = useMemo(() => chartItems.filter(inTime), [chartItems, inTime])

  const actions = useMemo(
    () => ({
      setQuery: (query: string) => setFilters((f) => ({ ...f, query })),
      setRange: (range: TimeRange) => setFilters((f) => ({ ...f, range, day: null })),
      setDay: (day: string | null) => setFilters((f) => ({ ...f, day: f.day === day ? null : day, range: 'all' })),
      toggleTopic: (t: string) => setFilters((f) => ({ ...f, topics: toggle(f.topics, t) })),
      toggleService: (s: string) => setFilters((f) => ({ ...f, services: toggle(f.services, s) })),
      clearAll: () => setFilters(EMPTY_FILTERS),
    }),
    []
  )

  const activeCount =
    (filters.query ? 1 : 0) + (filters.range !== 'all' ? 1 : 0) + (filters.day ? 1 : 0) + filters.topics.length + filters.services.length

  return { filters, actions, results, chartItems, topicCounts, serviceCounts, activeCount }
}

export type FilterActions = ReturnType<typeof useFilters>['actions']
