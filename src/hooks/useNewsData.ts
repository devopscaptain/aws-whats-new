import { useState, useEffect } from 'react'
import type { WhatsNewFeed } from '../types/news'

// BASE_URL follows vite's `base`, so this works both locally and under /aws-whats-new/ on Pages
const DATA_URL = `${import.meta.env.BASE_URL}data/whats-new.json`

export function useNewsData() {
  const [feed, setFeed] = useState<WhatsNewFeed | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(DATA_URL)
      .then((r) => {
        if (!r.ok) throw new Error(`The data file returned HTTP ${r.status}.`)
        return r.json() as Promise<WhatsNewFeed>
      })
      .then((data) => {
        if (!cancelled) setFeed(data)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { feed, loading, error }
}
