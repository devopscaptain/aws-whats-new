import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'

interface SearchBarProps {
  query: string
  onChange: (q: string) => void
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

export function SearchBar({ query, onChange }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(query)

  // Follow outside changes, e.g. "Clear all filters"
  useEffect(() => setValue(query), [query])

  // Debounce typing before it reaches the filters
  useEffect(() => {
    if (value === query) return
    const t = setTimeout(() => onChange(value), 180)
    return () => clearTimeout(t)
  }, [value, query, onChange])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const clear = () => {
    setValue('')
    onChange('')
    inputRef.current?.focus()
  }

  return (
    <div role="search" className="relative w-full">
      <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            if (value) clear()
            else inputRef.current?.blur()
          }
        }}
        placeholder="Search announcements"
        aria-label="Search announcements"
        className="h-10 w-full rounded-xl border border-line/80 bg-ink/[0.04] pl-9 pr-16 text-[15px] text-ink placeholder:text-faint focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/20 [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
        {value ? (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search"
            className="rounded-md p-1.5 text-soft hover:bg-sunken hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <kbd className="hidden rounded-md border border-line bg-panel/60 px-1.5 py-0.5 font-sans text-xs text-faint sm:block">
            {isMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        )}
      </div>
    </div>
  )
}
