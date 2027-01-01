import { useMemo } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import type { Filters, TimeRange } from '../types/news'
import type { FilterActions } from '../hooks/useFilters'

interface TopicBarProps {
  filters: Filters
  actions: FilterActions
  topicCounts: Map<string, number>
  activeCount: number
  onOpenFilters: () => void
}

const RANGES: { value: TimeRange; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
]

const pill = 'shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all'
const pillOff = 'border border-line bg-panel/60 text-soft hover:border-cyan/50 hover:text-ink'
const pillOn = 'bg-gradient-brand border border-transparent text-on-accent shadow-md shadow-brass/25'

// Topics as a scrollable row of pills, with the date range and the full filter panel beside them
export function TopicBar({ filters, actions, topicCounts, activeCount, onOpenFilters }: TopicBarProps) {
  const topics = useMemo(() => {
    const names = new Set([...topicCounts.keys(), ...filters.topics])
    return [...names].sort((a, b) => (topicCounts.get(b) ?? 0) - (topicCounts.get(a) ?? 0) || a.localeCompare(b))
  }, [topicCounts, filters.topics])

  const noTopic = filters.topics.length === 0

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        {/* The mask fades the last pill out, hinting that the row scrolls */}
        <div
          role="group"
          aria-label="Topics"
          className="no-scrollbar flex gap-2 overflow-x-auto py-1 pr-10 [mask-image:linear-gradient(to_right,black_calc(100%-3rem),transparent)]"
        >
          <button type="button" aria-pressed={noTopic} onClick={() => filters.topics.forEach(actions.toggleTopic)} className={`${pill} ${noTopic ? pillOn : pillOff}`}>
            All topics
          </button>
          {topics.map((t) => {
            const on = filters.topics.includes(t)
            return (
              <button key={t} type="button" aria-pressed={on} onClick={() => actions.toggleTopic(t)} className={`${pill} ${on ? pillOn : pillOff}`}>
                {t}
                <span className={`ml-1.5 text-xs tabular ${on ? 'text-on-accent/70' : 'text-faint'}`}>{topicCounts.get(t) ?? 0}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div role="radiogroup" aria-label="Published" className="hidden shrink-0 rounded-full border border-line bg-panel/60 p-0.5 sm:flex">
        {RANGES.map((r) => {
          const on = filters.range === r.value && !filters.day
          return (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={r.value === 'all' ? 'All time' : `Last ${r.label.replace('d', ' days')}`}
              onClick={() => actions.setRange(r.value)}
              className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${on ? 'bg-ink text-page' : 'text-soft hover:text-ink'}`}
            >
              {r.label}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onOpenFilters}
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-line bg-panel/60 px-3.5 text-sm font-semibold hover:border-cyan/50"
      >
        <SlidersHorizontal aria-hidden className="h-4 w-4" />
        <span className="hidden sm:inline">Filters</span>
        {activeCount > 0 && <span className="bg-gradient-brand rounded-full px-1.5 text-xs font-bold text-on-accent tabular">{activeCount}</span>}
      </button>
    </div>
  )
}
