import { format, formatDistanceToNow, isToday, isYesterday, parseISO, subDays, isAfter } from 'date-fns'

/** Local calendar day, used to group announcements */
export function dayKey(iso: string): string {
  return format(parseISO(iso), 'yyyy-MM-dd')
}

export function dayHeading(key: string): string {
  const date = parseISO(key)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'EEEE, MMMM d')
}

export function dayHeadingYear(key: string): string | null {
  const date = parseISO(key)
  if (isToday(date) || isYesterday(date)) return null
  return date.getFullYear() === new Date().getFullYear() ? null : format(date, 'yyyy')
}

export function shortDay(key: string): string {
  return format(parseISO(key), 'MMM d')
}

export function timeOfDay(iso: string): string {
  return format(parseISO(iso), 'h:mm a')
}

export function fullDateTime(iso: string): string {
  return format(parseISO(iso), 'MMMM d, yyyy, h:mm a')
}

export function lastSynced(iso: string): string {
  return formatDistanceToNow(parseISO(iso), { addSuffix: true })
}

/** Worked out at view time, not stored, so it can't go stale */
export function isNew(iso: string, now = new Date()): boolean {
  return isAfter(parseISO(iso), subDays(now, 7))
}

export function withinDays(iso: string, days: number, now = new Date()): boolean {
  return isAfter(parseISO(iso), subDays(now, days))
}

/** The last `count` local days, oldest first, as yyyy-MM-dd */
export function lastDays(count: number, now = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => format(subDays(now, count - 1 - i), 'yyyy-MM-dd'))
}
