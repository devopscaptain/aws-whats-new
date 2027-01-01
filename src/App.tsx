import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { TopicBar } from './components/TopicBar'
import { FilterPanel } from './components/FilterPanel'
import { FilterDrawer } from './components/FilterDrawer'
import { Feed } from './components/Feed'
import { EmptyState } from './components/EmptyState'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { useNewsData } from './hooks/useNewsData'
import { useFilters } from './hooks/useFilters'
import { shortDay } from './utils/dateUtils'
import type { WhatsNewItem } from './types/news'

const EMPTY: WhatsNewItem[] = []
const RANGE_LABEL = { '7d': 'Last 7 days', '30d': 'Last 30 days' } as const

// The topic bar sticks just under the header, whose height changes when the search wraps on small screens
function useHeaderHeightVar() {
  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return
    const ro = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`)
    })
    ro.observe(header)
    return () => ro.disconnect()
  }, [])
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-cyan/40 bg-cyan/10 py-0.5 pl-3 pr-1 text-sm font-medium">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove filter: ${label}`} className="rounded-full p-0.5 text-soft hover:bg-cyan/20 hover:text-ink">
        <X className="h-3.5 w-3.5" />
      </button>
    </span>
  )
}

export default function App() {
  const { feed, loading, error } = useNewsData()
  const items = feed?.items ?? EMPTY
  const { filters, actions, results, chartItems, topicCounts, serviceCounts, activeCount } = useFilters(items)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useHeaderHeightVar()

  const ready = !loading && !error

  return (
    <div className="relative flex min-h-screen flex-col">
      <div aria-hidden className="backdrop-mesh" />
      <div aria-hidden className="dots" />
      <div aria-hidden className="grain" />

      <a
        href="#feed"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-page"
      >
        Skip to announcements
      </a>

      <Header query={filters.query} onSearch={actions.setQuery} />

      {ready && (
        <Hero
          items={items}
          chartItems={chartItems}
          lastUpdated={feed?.lastUpdated ?? null}
          selectedDay={filters.day}
          onSelectDay={actions.setDay}
          selectedServices={filters.services}
          onToggleService={actions.toggleService}
        />
      )}

      <div className="mx-auto w-full max-w-shell flex-1 px-3 sm:px-6">
        {ready && (
          <div className="glass sticky top-[calc(var(--header-h)+0.5rem)] z-20 mt-6 rounded-[22px] px-2 py-1.5 shadow-xl shadow-black/10 sm:mt-10 sm:px-2.5">
            <TopicBar
              filters={filters}
              actions={actions}
              topicCounts={topicCounts}
              activeCount={activeCount}
              onOpenFilters={() => setDrawerOpen(true)}
            />
          </div>
        )}

        <main id="feed" className="min-w-0 pb-6 pt-4">
          {loading && <LoadingSkeleton />}

          {error && (
            <div role="alert" className="glass mt-10 rounded-3xl px-6 py-16 text-center">
              <h2 className="font-display text-xl font-bold">Couldn't load announcements</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-soft">
                {error} Reload the page to try again. If you're running the site locally, run{' '}
                <code className="rounded bg-sunken px-1.5 py-0.5 text-[13px]">npm run fetch</code> first.
              </p>
            </div>
          )}

          {ready && (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <p className="mr-2 text-sm text-soft tabular" aria-live="polite">
                  {results.length === items.length
                    ? `${items.length.toLocaleString()} announcements`
                    : `${results.length.toLocaleString()} of ${items.length.toLocaleString()} announcements`}
                </p>
                {filters.query && <Chip label={`"${filters.query}"`} onRemove={() => actions.setQuery('')} />}
                {filters.day && <Chip label={shortDay(filters.day)} onRemove={() => actions.setDay(null)} />}
                {filters.range !== 'all' && <Chip label={RANGE_LABEL[filters.range]} onRemove={() => actions.setRange('all')} />}
                {filters.topics.map((t) => (
                  <Chip key={t} label={t} onRemove={() => actions.toggleTopic(t)} />
                ))}
                {filters.services.map((s) => (
                  <Chip key={s} label={s} onRemove={() => actions.toggleService(s)} />
                ))}
                {activeCount > 0 && (
                  <button type="button" onClick={actions.clearAll} className="ml-1 text-sm font-semibold text-cyan underline-offset-2 hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              {results.length === 0 ? (
                <EmptyState query={filters.query} onClear={actions.clearAll} />
              ) : (
                <Feed items={results} selectedServices={filters.services} onToggleService={actions.toggleService} resetKey={JSON.stringify(filters)} />
              )}
            </>
          )}
        </main>
      </div>

      <FilterDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} resultCount={results.length}>
        <FilterPanel filters={filters} actions={actions} topicCounts={topicCounts} serviceCounts={serviceCounts} />
      </FilterDrawer>

      <footer className="mt-16 border-t border-line/70">
        <div className="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-soft sm:px-6">
          <p>
            Built by{' '}
            <a href="https://devopscaptain.com" target="_blank" rel="noopener noreferrer" className="font-bold text-brass hover:underline">
              DevOps Captain
            </a>
            . Not affiliated with Amazon Web Services.
          </p>
          <p>
            Source:{' '}
            <a href="https://aws.amazon.com/new/" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink hover:text-cyan">
              aws.amazon.com/new
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
