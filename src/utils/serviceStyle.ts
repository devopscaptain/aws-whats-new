// Each service gets a stable gradient and a short monogram, e.g. "Amazon EC2" → "EC2", "Amazon Bedrock" → "Be"
const GRADIENTS = [
  ['#f5b942', '#c8913a'],
  ['#22d3ee', '#0891b2'],
  ['#a78bfa', '#7c3aed'],
  ['#22d3ee', '#a78bfa'],
  ['#f5b942', '#f97316'],
  ['#38bdf8', '#6366f1'],
  ['#2dd4bf', '#0ea5e9'],
  ['#c084fc', '#f472b6'],
]

function hash(str: string) {
  let h = 5381
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h) ^ str.charCodeAt(i)
  return Math.abs(h)
}

export function serviceGradient(name: string): string {
  const [a, b] = GRADIENTS[hash(name) % GRADIENTS.length]
  return `linear-gradient(135deg, ${a}, ${b})`
}

export function monogram(name: string): string {
  const words = name.replace(/^(Amazon|AWS)\s+/, '').split(/\s+/).filter(Boolean)
  const first = words[0] ?? name
  if (/^[A-Z0-9-]{2,4}$/.test(first)) return first.replace(/-/g, '')
  return first.slice(0, 2).replace(/^./, (c) => c.toUpperCase())
}
