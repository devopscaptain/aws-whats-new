import { useState } from 'react'
import { Github, Moon, Rss, ShipWheel, Sun } from 'lucide-react'
import { SearchBar } from './SearchBar'

interface HeaderProps {
  query: string
  onSearch: (q: string) => void
}

// Ship's wheel in brass, as on devopscaptain.com
function Logo() {
  return (
    <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brass/40 bg-brass/10 shadow-[0_0_18px_rgb(var(--g1)/0.25)]">
      <ShipWheel className="h-5 w-5 text-brass" strokeWidth={2} />
    </span>
  )
}

const iconButton = 'rounded-xl p-2 text-soft transition-colors hover:bg-ink/10 hover:text-ink'

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const flip = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Private mode: the choice just won't be remembered
    }
    setDark(next)
  }
  return (
    <button type="button" onClick={flip} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className={iconButton}>
      {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  )
}

export function Header({ query, onSearch }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
      <div className="glass mx-auto flex max-w-shell flex-wrap items-center gap-x-5 gap-y-2.5 rounded-[22px] px-3 py-2.5 shadow-xl shadow-black/5 sm:px-4">
        <a href="./" className="flex items-center gap-2.5 rounded-xl">
          <Logo />
          <span className="leading-none">
            <span className="block font-display text-[17px] font-bold tracking-tight">AWS What's New</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-brass">by DevOps Captain</span>
          </span>
        </a>

        <div className="order-last w-full md:order-none md:ml-auto md:w-[24rem]">
          <SearchBar query={query} onChange={onSearch} />
        </div>

        <nav aria-label="Site" className="ml-auto flex items-center gap-0.5 md:ml-0">
          <ThemeToggle />
          <a
            href="https://aws.amazon.com/about-aws/whats-new/recent/feed/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="AWS What's New RSS feed (opens in new tab)"
            className={iconButton}
          >
            <Rss className="h-[18px] w-[18px]" />
          </a>
          <a
            href="https://github.com/devopscaptain/aws-whats-new"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source code on GitHub (opens in new tab)"
            className={iconButton}
          >
            <Github className="h-[18px] w-[18px]" />
          </a>
        </nav>
      </div>
    </header>
  )
}
