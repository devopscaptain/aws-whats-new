import type { Config } from 'tailwindcss'

// Colors are CSS variables (see src/index.css) so light and dark themes share one set of class names
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: v('page'),
        panel: v('panel'),
        sunken: v('sunken'),
        line: v('line'),
        ink: v('ink'),
        soft: v('soft'),
        faint: v('faint'),
        accent: v('accent'),
        'accent-ink': v('accent-ink'),
        'on-accent': v('on-accent'),
        brass: v('g1'),
        cyan: v('g2'),
        violet: v('g3'),
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: {
        shell: '78rem',
      },
    },
  },
  plugins: [],
} satisfies Config
