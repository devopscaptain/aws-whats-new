import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface FilterDrawerProps {
  open: boolean
  onClose: () => void
  resultCount: number
  children: React.ReactNode
}

// The full filter panel. A native <dialog> handles focus trapping and Escape.
export function FilterDrawer({ open, onClose, resultCount, children }: FilterDrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      aria-labelledby="filter-drawer-title"
      className="m-0 ml-auto h-full max-h-none w-full max-w-sm border-l border-line bg-page p-0 text-ink"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="filter-drawer-title" className="font-display text-xl font-extrabold tracking-tight">
            Filters
          </h2>
          <button type="button" onClick={onClose} aria-label="Close filters" className="rounded-md p-1.5 text-soft hover:bg-sunken hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        <div className="border-t border-line p-4">
          <button
            type="button"
            onClick={onClose}
            className="bg-gradient-brand h-12 w-full rounded-full text-[15px] font-bold text-on-accent shadow-lg shadow-brass/25"
          >
            Show {resultCount.toLocaleString()} {resultCount === 1 ? 'announcement' : 'announcements'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
