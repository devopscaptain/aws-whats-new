import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import type { WhatsNewItem } from '../types/news'
import { ServiceIcon } from './ServiceIcon'
import { dayHeading, dayHeadingYear, dayKey, fullDateTime, isNew, timeOfDay } from '../utils/dateUtils'

interface FeedProps {
  items: WhatsNewItem[]
  selectedServices: string[]
  onToggleService: (s: string) => void
  /** Changes whenever the filters do, to start again from the first page */
  resetKey: string
}

const PAGE_SIZE = 40

function FeedCard({
  item,
  selectedServices,
  onToggleService,
}: {
  item: WhatsNewItem
  selectedServices: string[]
  onToggleService: (s: string) => void
}) {
  const fresh = isNew(item.publishedAt)
  return (
    <li className="glass ring-gradient group relative flex gap-4 rounded-[20px] p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
      <ServiceIcon name={item.services[0]} />

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2 font-mono text-[11px] text-faint">
          <time dateTime={item.publishedAt} title={fullDateTime(item.publishedAt)} className="tabular">
            {timeOfDay(item.publishedAt)}
          </time>
          {fresh && (
            <span className="bg-gradient-brand rounded-full px-2 py-px text-[10px] font-bold uppercase tracking-wide text-on-accent">New</span>
          )}
        </div>

        <h3 className="font-display text-[17px] font-bold leading-snug tracking-tight">
          {/* The link's ::after covers the whole card, so the card is one click target */}
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0 after:rounded-[20px] after:content-['']">
            {item.title}
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </h3>

        {item.description && <p className="mt-1.5 line-clamp-2 max-w-[70ch] text-[15px] leading-relaxed text-soft">{item.description}</p>}

        {(item.services.length > 0 || item.topics.length > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {item.services.slice(0, 4).map((s) => {
              const on = selectedServices.includes(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onToggleService(s)}
                  aria-pressed={on}
                  title={on ? `Stop filtering by ${s}` : `Show only ${s}`}
                  className={[
                    'relative z-10 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                    on ? 'border-cyan/60 bg-cyan/15 text-ink' : 'border-line bg-ink/[0.03] text-soft hover:border-cyan/50 hover:text-ink',
                  ].join(' ')}
                >
                  {s}
                </button>
              )
            })}
            {item.services.length > 4 && <span className="text-xs text-faint">+{item.services.length - 4}</span>}
            {item.topics.map((t) => (
              <span key={t} className="text-xs text-faint">
                #{t.toLowerCase().replace(/\s*&\s*/g, '-').replace(/\s+/g, '-')}
              </span>
            ))}
          </div>
        )}
      </div>

      <ArrowUpRight
        aria-hidden
        className="hidden h-5 w-5 shrink-0 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan sm:block"
      />
    </li>
  )
}

export function Feed({ items, selectedServices, onToggleService, resetKey }: FeedProps) {
  const [limit, setLimit] = useState(PAGE_SIZE)

  useEffect(() => setLimit(PAGE_SIZE), [resetKey])

  const groups = useMemo(() => {
    const out: { day: string; items: WhatsNewItem[] }[] = []
    for (const item of items.slice(0, limit)) {
      const day = dayKey(item.publishedAt)
      const last = out[out.length - 1]
      if (last?.day === day) last.items.push(item)
      else out.push({ day, items: [item] })
    }
    return out
  }, [items, limit])

  // Full-day totals, so a heading isn't wrong when a day is split across pages
  const dayTotals = useMemo(() => {
    const m = new Map<string, number>()
    for (const i of items) {
      const k = dayKey(i.publishedAt)
      m.set(k, (m.get(k) ?? 0) + 1)
    }
    return m
  }, [items])

  const remaining = items.length - limit

  return (
    <div className="relative">
      {/* Timeline rail */}
      <div aria-hidden className="absolute bottom-0 left-[7px] top-3 hidden w-px bg-gradient-to-b from-brass/60 via-violet/30 to-transparent sm:block" />

      <div className="space-y-10">
        {groups.map(({ day, items: dayItems }, gi) => {
          const year = dayHeadingYear(day)
          const total = dayTotals.get(day) ?? dayItems.length
          return (
            <section key={day} aria-labelledby={`day-${day}`} className="sm:pl-10">
              <div className="relative mb-4 flex items-baseline gap-3">
                <span
                  aria-hidden
                  className={`absolute -left-10 top-1.5 hidden h-[15px] w-[15px] rounded-full border-[3px] border-page sm:block ${gi === 0 ? 'bg-gradient-brand shadow-[0_0_16px_rgb(var(--g1)/0.6)]' : 'bg-violet/70'}`}
                />
                <h2 id={`day-${day}`} className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                  {dayHeading(day)}
                  {year && <span className="ml-2 font-semibold text-faint">{year}</span>}
                </h2>
                <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-semibold text-soft tabular">{total}</span>
              </div>
              <ul className="space-y-3">
                {dayItems.map((item) => (
                  <FeedCard key={item.id} item={item} selectedServices={selectedServices} onToggleService={onToggleService} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {remaining > 0 && (
        <div className="mt-10 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE_SIZE)}
            className="bg-gradient-brand h-11 rounded-full px-6 text-sm font-bold text-on-accent shadow-lg shadow-brass/25 transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            Load {Math.min(PAGE_SIZE, remaining)} more
          </button>
          <p className="text-xs text-faint tabular">
            Showing {limit.toLocaleString()} of {items.length.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  )
}
