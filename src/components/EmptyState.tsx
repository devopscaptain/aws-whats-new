import { SearchX } from 'lucide-react'

interface EmptyStateProps {
  query: string
  onClear: () => void
}

export function EmptyState({ query, onClear }: EmptyStateProps) {
  return (
    <div className="glass flex flex-col items-center rounded-3xl px-6 py-20 text-center">
      <span className="bg-gradient-brand mb-5 flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg shadow-brass/30"><SearchX aria-hidden className="h-7 w-7 text-on-accent" /></span>
      <h2 className="font-display text-xl font-bold tracking-tight">
        {query ? `No announcements match "${query}" with these filters` : 'No announcements match these filters'}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-soft">Remove a filter, pick a wider date range, or start again.</p>
      <button
        type="button"
        onClick={onClear}
        className="bg-gradient-brand mt-6 h-11 rounded-full px-6 text-sm font-bold text-on-accent shadow-lg shadow-brass/25"
      >
        Clear all filters
      </button>
    </div>
  )
}
