import { INFLUENCES } from '../content/feelings'
import type { Day, DayKey } from '../data/types'

/** Darunter wäre jedes „Muster“ Zufall. */
export const MIN_DAYS = 3
export const MIN_DIFFERENCE = 0.5
export const GOOD_SLEEP_HOURS = 7
const MAX_WORSE = 2

export interface Pattern {
  id: string
  text: string
  direction: 'better' | 'worse'
  withDays: number
  withAverage: number
  withoutDays: number
  withoutAverage: number
}

export const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length

function compare(id: string, phrase: string, days: Day[], has: (d: Day) => boolean): Pattern | null {
  const yes: number[] = []
  const no: number[] = []
  for (const d of days) if (d.mood) (has(d) ? yes : no).push(d.mood)
  if (yes.length < MIN_DAYS || no.length < MIN_DAYS) return null
  const a = average(yes)
  const b = average(no)
  if (Math.abs(a - b) < MIN_DIFFERENCE) return null
  const direction = a > b ? 'better' : 'worse'
  return {
    id,
    text: `${phrase} war deine Stimmung im Schnitt ${direction === 'better' ? 'besser' : 'gedrückter'}.`,
    direction,
    withDays: yes.length,
    withAverage: a,
    withoutDays: no.length,
    withoutAverage: b,
  }
}

/**
 * Nennt zuerst, was guttut. Belastendes bleibt knapp, damit der Verlauf nicht zum Grübeln einlädt.
 * Vergleicht die Stimmung an Tagen mit und ohne einen Einfluss.
 * Tage, an denen gar kein Einfluss gewählt wurde, bleiben außen vor: Dort ist unbekannt, was los war.
 */
export function findPatterns(days: Day[], practiceDays: ReadonlySet<DayKey> = new Set()): Pattern[] {
  const detailed = days.filter((d) => d.influences.length > 0)
  const slept = days.filter((d) => d.sleepHours !== null)
  const found = [
    ...INFLUENCES.map((i) => compare(i.id, i.phrase, detailed, (d) => d.influences.includes(i.id))),
    compare('sleep', `Nach mindestens ${GOOD_SLEEP_HOURS} Stunden Schlaf`, slept, (d) => (d.sleepHours ?? 0) >= GOOD_SLEEP_HOURS),
    compare('practice', 'An Tagen mit einer Übung', days, (d) => practiceDays.has(d.date)),
  ].filter((p): p is Pattern => p !== null)
  const size = (p: Pattern) => Math.abs(p.withAverage - p.withoutAverage)
  const sorted = found.sort((a, b) => size(b) - size(a))
  return [...sorted.filter((p) => p.direction === 'better'), ...sorted.filter((p) => p.direction === 'worse').slice(0, MAX_WORSE)]
}

export interface Summary {
  moodDays: number
  goodDays: number
  closedDays: number
  sleepAverage: number | null
}
export function summarize(days: Day[]): Summary {
  const moods = days.flatMap((d) => (d.mood ? [d.mood] : []))
  const sleep = days.flatMap((d) => (d.sleepHours !== null ? [d.sleepHours] : []))
  return {
    moodDays: moods.length,
    goodDays: moods.filter((m) => m >= 4).length,
    closedDays: days.filter((d) => d.closedAt !== null).length,
    sleepAverage: sleep.length ? average(sleep) : null,
  }
}
