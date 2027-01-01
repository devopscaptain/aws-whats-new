import { useMemo } from 'react'
import { ArrowUpRight, CalendarDays, Sparkles } from 'lucide-react'
import type { WhatsNewItem } from '../types/news'
import { ActivityChart } from './ActivityChart'
import { ServiceIcon } from './ServiceIcon'
import { dayKey, lastSynced, withinDays } from '../utils/dateUtils'
import { format } from 'date-fns'

interface HeroProps {
  items: WhatsNewItem[]
  chartItems: WhatsNewItem[]
  lastUpdated: string | null
  selectedDay: string | null
  onSelectDay: (day: string | null) => void
  selectedServices: string[]
  onToggleService: (s: string) => void
}

const tile = 'glass rounded-[22px] p-5 sm:p-6'

export function Hero({ items, chartItems, lastUpdated, selectedDay, onSelectDay, selectedServices, onToggleService }: HeroProps) {
  const stats = useMemo(() => {
    const todayKey = format(new Date(), 'yyyy-MM-dd')
    const week = items.filter((i) => withinDays(i.publishedAt, 7))
    const counts = new Map<string, number>()
    for (const i of week) for (const s of i.services) counts.set(s, (counts.get(s) ?? 0) + 1)
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
    return {
      today: items.filter((i) => dayKey(i.publishedAt) === todayKey).length,
      week: week.length,
      weekServices: counts.size,
      top,
      latest: items[0],
    }
  }, [items])

  const topMax = stats.top[0]?.[1] ?? 1

  return (
    <section aria-label="Overview" className="mx-auto grid max-w-shell gap-3 px-3 pt-6 sm:gap-4 sm:px-6 sm:pt-10 lg:grid-cols-4">
      {/* Headline */}
      <div className={`${tile} relative overflow-hidden lg:col-span-2`}>
        {lastUpdated && (
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] text-emerald-600 dark:text-emerald-300">
            <span className="live-dot h-2 w-2 rounded-full bg-emerald-400" />
            Synced {lastSynced(lastUpdated)}
          </p>
        )}
        <h1 className="mt-5 font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.035em] sm:text-6xl">
          Every AWS launch,
          <br />
          <span className="font-serif text-[1.12em] font-normal italic tracking-normal text-violet">as it lands.</span>
        </h1>
        <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-soft sm:text-base">
          The official AWS What's New feed, grouped by day, searchable, and filterable by service. Refreshed every
          morning.
        </p>
      </div>

      {/* Activity chart */}
      <div className={`${tile} lg:col-span-2 lg:row-span-2`}>
        <ActivityChart items={chartItems} selectedDay={selectedDay} onSelectDay={onSelectDay} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-2">
        <div className={tile}>
          <Sparkles aria-hidden className="h-5 w-5 text-cyan" />
          <p className="mt-3 font-display text-4xl font-extrabold tracking-tight tabular">{stats.week}</p>
          <p className="text-sm text-soft">launches in the last 7 days</p>
        </div>
        <div className={tile}>
          <CalendarDays aria-hidden className="h-5 w-5 text-brass" />
          <p className="mt-3 font-display text-4xl font-extrabold tracking-tight tabular">{stats.today}</p>
          <p className="text-sm text-soft">{stats.today === 1 ? 'launch' : 'launches'} today</p>
        </div>
      </div>

      {/* Latest launch */}
      {stats.latest && (
        <a
          href={stats.latest.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${tile} ring-gradient group flex flex-col lg:col-span-2`}
        >
          <div className="flex items-center justify-between">
            <span className="bg-gradient-brand rounded-full px-3 py-1 text-xs font-bold text-on-accent">Latest launch</span>
            <ArrowUpRight aria-hidden className="h-5 w-5 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
          </div>
          <div className="mt-4 flex gap-4">
            <ServiceIcon name={stats.latest.services[0]} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold leading-snug tracking-tight">
                {stats.latest.title}
                <span className="sr-only"> (opens in new tab)</span>
              </h2>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-soft">{stats.latest.description}</p>
              <p className="mt-2 font-mono text-[11px] text-faint">{lastSynced(stats.latest.publishedAt)}</p>
            </div>
          </div>
        </a>
      )}

      {/* Busiest services */}
      <div className={`${tile} lg:col-span-2`}>
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold tracking-tight">Busiest services this week</h2>
          <span className="font-mono text-[11px] text-faint">{stats.weekServices} services shipped</span>
        </div>
        {stats.top.length === 0 ? (
          <p className="mt-4 text-sm text-soft">No service launches in the last 7 days.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {stats.top.map(([name, count]) => {
              const on = selectedServices.includes(name)
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onToggleService(name)}
                    aria-pressed={on}
                    className={`group flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors ${on ? 'bg-cyan/10' : 'hover:bg-ink/5'}`}
                  >
                    <ServiceIcon name={name} size="sm" />
                    <span className="w-40 shrink-0 truncate text-sm font-medium sm:w-48">{name}</span>
                    <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <span
                        className="bg-gradient-cool absolute inset-y-0 left-0 rounded-full"
                        style={{ width: `${(count / topMax) * 100}%` }}
                      />
                    </span>
                    <span className="w-6 text-right text-sm font-semibold tabular">{count}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
