import type { Day, DayKey } from '../data/types'
import { addDays, addMonths, formatMonth, formatShort, monthOf, weekOf } from './dates'
import { average } from './insights'

export type Range = 'month' | 'quarter' | 'year'

export interface SeriesPoint {
  key: string
  /** Für die Anzeige beim Antippen */
  label: string
  /** Mittlere Stimmung, `null` ohne Einträge */
  value: number | null
}

/** Vier Wochen nach Tagen, drei Monate nach Wochen, ein Jahr nach Monaten. */
export function moodSeries(days: Day[], range: Range, today: DayKey): SeriesPoint[] {
  const moods = new Map(days.flatMap((d) => (d.mood ? [[d.date, d.mood] as const] : [])))
  const mean = (keys: DayKey[]) => {
    const values = keys.flatMap((k) => moods.get(k) ?? [])
    return values.length ? average(values) : null
  }
  if (range === 'month') {
    return Array.from({ length: 28 }, (_, i) => {
      const key = addDays(today, i - 27)
      return { key, label: formatShort(key), value: moods.get(key) ?? null }
    })
  }
  if (range === 'quarter') {
    const monday = weekOf(today)[0]
    return Array.from({ length: 13 }, (_, i) => {
      const week = weekOf(addDays(monday, (i - 12) * 7))
      return { key: week[0], label: `${formatShort(week[0])} bis ${formatShort(week[6])}`, value: mean(week) }
    })
  }
  return Array.from({ length: 12 }, (_, i) => {
    const month = addMonths(monthOf(today), i - 11)
    return { key: month, label: formatMonth(month), value: mean([...moods.keys()].filter((k) => monthOf(k) === month)) }
  })
}

/** Erster Tag, der im Zeitraum noch mitzählt */
export function rangeStart(range: Range, today: DayKey): DayKey {
  const first = moodSeries([], range, today)[0].key
  return range === 'year' ? `${first}-01` : first
}
