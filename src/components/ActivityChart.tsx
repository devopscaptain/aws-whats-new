import { useMemo, useState } from 'react'
import type { WhatsNewItem } from '../types/news'
import { dayKey, lastDays, shortDay } from '../utils/dateUtils'

interface ActivityChartProps {
  items: WhatsNewItem[]
  selectedDay: string | null
  onSelectDay: (day: string | null) => void
}

const DAYS = 30
const BAR = 'linear-gradient(to top, rgb(var(--g3)), rgb(var(--g2)))'
const BAR_TODAY = 'linear-gradient(to top, rgb(var(--g1b)), rgb(var(--g1)))'

function plural(n: number) {
  return `${n.toLocaleString()} ${n === 1 ? 'announcement' : 'announcements'}`
}

export function ActivityChart({ items, selectedDay, onSelectDay }: ActivityChartProps) {
  const [focused, setFocused] = useState<string | null>(null)

  const { days, counts, max, total } = useMemo(() => {
    const days = lastDays(DAYS)
    const counts = new Map(days.map((d) => [d, 0]))
    for (const item of items) {
      const k = dayKey(item.publishedAt)
      if (counts.has(k)) counts.set(k, counts.get(k)! + 1)
    }
    const values = [...counts.values()]
    return { days, counts, max: Math.max(1, ...values), total: values.reduce((a, b) => a + b, 0) }
  }, [items])

  const today = days[days.length - 1]
  const readoutDay = focused ?? selectedDay

  return (
    <figure className="flex h-full flex-col">
      <figcaption className="mb-4 flex items-start justify-between gap-4">
        <div aria-live="polite">
          <p className="text-sm text-soft">
            {readoutDay ? (readoutDay === today ? 'Today' : shortDay(readoutDay)) : `Last ${DAYS} days`}
          </p>
          <p className="font-display text-3xl font-extrabold tracking-tight tabular">
            {(readoutDay ? counts.get(readoutDay) ?? 0 : total).toLocaleString()}
            <span className="ml-2 font-sans text-sm font-medium text-soft">
              {(readoutDay ? counts.get(readoutDay) ?? 0 : total) === 1 ? 'announcement' : 'announcements'}
            </span>
          </p>
        </div>
        {selectedDay ? (
          <button
            type="button"
            onClick={() => onSelectDay(null)}
            className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-soft hover:text-ink"
          >
            Show all days
          </button>
        ) : (
          <span className="hidden font-mono text-[11px] text-faint sm:block">Click a bar to filter</span>
        )}
      </figcaption>

      <div
        className="flex min-h-[7rem] flex-1 items-end gap-[3px] sm:gap-1"
        role="group"
        aria-label={`Announcements per day for the last ${DAYS} days. Select a day to see only its announcements.`}
        onMouseLeave={() => setFocused(null)}
      >
        {days.map((d, i) => {
          const count = counts.get(d) ?? 0
          const selected = d === selectedDay
          const lit = selected || focused === d || (!selectedDay && d === today)
          return (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDay(d)}
              onMouseEnter={() => setFocused(d)}
              onFocus={() => setFocused(d)}
              onBlur={() => setFocused(null)}
              aria-pressed={selected}
              aria-label={`${d === today ? 'Today' : shortDay(d)}, ${plural(count)}`}
              className="relative flex h-full flex-1 items-end rounded-md"
            >
              <span
                className="bar-grow block w-full rounded-full transition-[opacity,filter] duration-200"
                style={{
                  height: count ? `${Math.max(8, (count / max) * 100)}%` : '4px',
                  background: !count ? 'rgb(var(--ink) / 0.12)' : d === today || selected ? BAR_TODAY : BAR,
                  opacity: lit ? 1 : selectedDay ? 0.3 : 0.8,
                  filter: lit ? `drop-shadow(0 0 10px rgb(var(${d === today || selected ? '--g1' : '--g2'}) / 0.55))` : undefined,
                  animationDelay: `${i * 14}ms`,
                }}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex justify-between font-mono text-[11px] text-faint" aria-hidden>
        <span>{shortDay(days[0])}</span>
        <span>{shortDay(days[Math.floor(DAYS / 2)])}</span>
        <span>Today</span>
      </div>
    </figure>
  )
}
