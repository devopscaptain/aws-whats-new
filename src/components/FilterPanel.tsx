import { useId, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import type { Filters, TimeRange } from '../types/news'
import type { FilterActions } from '../hooks/useFilters'

interface FilterPanelProps {
  filters: Filters
  actions: FilterActions
  topicCounts: Map<string, number>
  serviceCounts: Map<string, number>
}

const RANGE_OPTIONS: { value: TimeRange; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
]

const SERVICES_SHOWN = 12

// Selected options stay listed even when nothing else matches them
function sortedOptions(counts: Map<string, number>, selected: string[]) {
  const names = new Set([...counts.keys(), ...selected])
  return [...names]
    .map((name) => ({ name, count: counts.get(name) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id={id} className="font-display text-base font-bold tracking-tight">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function OptionList({
  options,
  selected,
  onToggle,
}: {
  options: { name: string; count: number }[]
  selected: string[]
  onToggle: (name: string) => void
}) {
  return (
    <ul className="-mx-2 space-y-px">
      {options.map(({ name, count }) => {
        const on = selected.includes(name)
        return (
          <li key={name}>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => onToggle(name)}
              className={[
                'flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                on ? 'bg-cyan/10 text-ink' : 'text-soft hover:bg-ink/5 hover:text-ink',
                count === 0 && !on ? 'opacity-50' : '',
              ].join(' ')}
            >
              <span
                aria-hidden
                className={[
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                  on ? 'bg-gradient-brand border-transparent text-on-accent' : 'border-line bg-panel',
                ].join(' ')}
              >
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className="text-xs text-faint tabular">{count}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function FilterPanel({ filters, actions, topicCounts, serviceCounts }: FilterPanelProps) {
  const [serviceQuery, setServiceQuery] = useState('')
  const [showAllServices, setShowAllServices] = useState(false)

  const topics = useMemo(() => sortedOptions(topicCounts, filters.topics), [topicCounts, filters.topics])
  const allServices = useMemo(() => sortedOptions(serviceCounts, filters.services), [serviceCounts, filters.services])

  const sq = serviceQuery.trim().toLowerCase()
  const matchingServices = sq ? allServices.filter((s) => s.name.toLowerCase().includes(sq)) : allServices
  const services = sq || showAllServices ? matchingServices : matchingServices.slice(0, SERVICES_SHOWN)

  return (
    <div className="space-y-5">
      <Section title="Published">
        <div role="radiogroup" aria-label="Published" className="grid grid-cols-3 rounded-full border border-line bg-ink/5 p-0.5">
          {RANGE_OPTIONS.map((o) => {
            const on = filters.range === o.value && !filters.day
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => actions.setRange(o.value)}
                className={[
                  'rounded-full py-1.5 text-sm font-semibold transition-colors',
                  on ? 'bg-ink text-page' : 'text-soft hover:text-ink',
                ].join(' ')}
              >
                {o.label}
              </button>
            )
          })}
        </div>
        {filters.day && <p className="mt-2 text-xs text-soft">A single day is selected in the chart.</p>}
      </Section>

      <Section title="Topics">
        <OptionList options={topics} selected={filters.topics} onToggle={actions.toggleTopic} />
      </Section>

      <Section title="Services" aside={<span className="text-xs text-faint tabular">{allServices.length}</span>}>
        <input
          type="search"
          value={serviceQuery}
          onChange={(e) => setServiceQuery(e.target.value)}
          placeholder="Find a service"
          aria-label="Find a service"
          className="mb-2 h-9 w-full rounded-xl border border-line bg-ink/[0.04] px-3 text-sm placeholder:text-faint focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/20"
        />
        {services.length > 0 ? (
          <OptionList options={services} selected={filters.services} onToggle={actions.toggleService} />
        ) : (
          <p className="py-2 text-sm text-soft">No service matches "{serviceQuery}".</p>
        )}
        {!sq && allServices.length > SERVICES_SHOWN && (
          <button
            type="button"
            onClick={() => setShowAllServices((v) => !v)}
            aria-expanded={showAllServices}
            className="mt-2 text-sm font-medium text-cyan underline-offset-2 hover:underline"
          >
            {showAllServices ? 'Show fewer' : `Show all ${allServices.length}`}
          </button>
        )}
      </Section>
    </div>
  )
}
