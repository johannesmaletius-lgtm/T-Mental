import type { DayKey } from '../data/types'

/** Bis 4 Uhr morgens zählt alles noch zum Vortag: Wer nachts schreibt, meint „heute“. */
export const DAY_STARTS_AT = 4

const pad = (n: number) => String(n).padStart(2, '0')

const toKey = (d: Date): DayKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function dayKey(now: Date = new Date()): DayKey {
  const d = new Date(now)
  if (d.getHours() < DAY_STARTS_AT) d.setDate(d.getDate() - 1)
  return toKey(d)
}

/** Mittags, damit die Zeitumstellung nie einen Tag verschiebt. */
export function fromKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function addDays(key: DayKey, n: number): DayKey {
  const d = fromKey(key)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Montag = 0 … Sonntag = 6 */
export const weekday = (key: DayKey): number => (fromKey(key).getDay() + 6) % 7

export function weekOf(key: DayKey): DayKey[] {
  const monday = addDays(key, -weekday(key))
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** `YYYY-MM` */
export const monthOf = (key: DayKey): string => key.slice(0, 7)

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1, 12)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

/** Kalenderfelder ab Montag, vorne mit `null` aufgefüllt. */
export function monthGrid(month: string): (DayKey | null)[] {
  const first = `${month}-01`
  const [y, m] = month.split('-').map(Number)
  const count = new Date(y, m, 0).getDate()
  return [
    ...Array.from({ length: weekday(first) }, () => null),
    ...Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`),
  ]
}

export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / 86_400_000)
}

const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('de-DE', options)
  return (d: Date) => f.format(d)
}
const longDay = format({ weekday: 'long', day: 'numeric', month: 'long' })
const longDayYear = format({ day: 'numeric', month: 'long', year: 'numeric' })
const monthYear = format({ month: 'long', year: 'numeric' })
const time = format({ hour: '2-digit', minute: '2-digit' })
const short = format({ day: 'numeric', month: 'numeric' })

export function formatDay(key: DayKey, today: DayKey = dayKey()): string {
  const diff = daysBetween(key, today)
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Gestern'
  return key.slice(0, 4) === today.slice(0, 4) ? longDay(fromKey(key)) : longDayYear(fromKey(key))
}
export const formatLongDay = (key: DayKey) => longDay(fromKey(key))
export const formatMonth = (month: string) => monthYear(fromKey(`${month}-01`))
export const formatShort = (key: DayKey) => short(fromKey(key)).replace(/\.?$/, '.')
export const formatTime = (ts: number) => time(new Date(ts))

export const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] as const
export const WEEKDAYS_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'] as const

/** `75` → `1:15` */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${pad(s % 60)}`
}
export const formatMinutes = (seconds: number) => `${Math.max(1, Math.round(seconds / 60))} Min.`
