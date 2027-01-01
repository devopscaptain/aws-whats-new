export function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading announcements" className="space-y-8 motion-safe:animate-pulse">
      {[5, 4].map((rows, g) => (
        <div key={g}>
          <div className="mb-4 h-7 w-40 rounded-full bg-sunken" />
          <div className="space-y-3">
            {Array.from({ length: rows }).map((_, i) => (
              <div key={i} className="glass space-y-2.5 rounded-2xl py-5 pl-20 pr-5">
                <div className="h-4 w-3/4 rounded-full bg-sunken" />
                <div className="h-3.5 w-full rounded-full bg-sunken" />
                <div className="h-3.5 w-2/3 rounded-full bg-sunken" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
