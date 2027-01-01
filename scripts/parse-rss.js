import crypto from 'crypto'
import { parseCategoryPaths } from './labels.js'

function extractTag(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const m = xml.match(re)
  if (!m) return ''
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()
}

function extractAllTags(xml, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'gi')
  const results = []
  let m
  while ((m = re.exec(xml)) !== null) {
    const val = m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()
    if (val) results.push(val)
  }
  return results
}

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

function decodeOnce(str) {
  return str.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : Number(code.slice(1))
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match
  })
}

// The feed sometimes escapes text twice ("&amp;amp;"), so decode until nothing changes
export function decodeEntities(str) {
  let prev
  let out = str
  for (let i = 0; i < 3 && out !== prev; i++) {
    prev = out
    out = decodeOnce(out)
  }
  return out
}

export function toPlainText(html) {
  // Decode first: the feed may send entity-encoded HTML
  return decodeEntities(decodeEntities(html).replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function toISODate(pubDate) {
  const d = new Date(pubDate)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export function parseRSS(xml) {
  const items = []
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi
  let m

  while ((m = itemRegex.exec(xml)) !== null) {
    const raw = m[1]

    const title = toPlainText(extractTag(raw, 'title'))
    const url = decodeEntities(extractTag(raw, 'link') || extractTag(raw, 'guid'))
    const publishedAt = toISODate(extractTag(raw, 'pubDate'))

    if (!title || !url) continue
    if (!publishedAt) {
      console.warn(`  Skipping item with unreadable date: ${title}`)
      continue
    }

    const { topics, services } = parseCategoryPaths(extractAllTags(raw, 'category'))

    items.push({
      id: crypto.createHash('sha256').update(url).digest('hex').slice(0, 16),
      title,
      description: toPlainText(extractTag(raw, 'description')).slice(0, 600),
      url,
      publishedAt,
      topics,
      services,
    })
  }

  return items
}
