import type { DayKey } from '../data/types'
import { fromKey } from '../lib/dates'

/** Kleine Schritte als Anregung. Alle gehen ohne Vorbereitung und auch mit wenig Kraft. */
export const HELP_IDEAS = [
  'Kurz rausgehen',
  'Musik hören',
  'Jemandem schreiben',
  'Etwas Warmes trinken',
  'Mich bewegen',
  'Warm duschen',
  'Handy weglegen',
  'Eine Ecke aufräumen',
  'Etwas kochen',
  'Früh ins Bett',
]

/** Was im Verlauf auffällt, lässt sich mit einem Tipp auf die Liste setzen. */
export const HELP_FOR: Record<string, string> = {
  friends: 'Freunde treffen',
  family: 'Zeit mit der Familie',
  sport: 'Mich bewegen',
  outside: 'Kurz rausgehen',
  hobby: 'Zeit für mein Hobby',
  alone: 'Zeit für mich',
}

/** Ein paar von der Liste, jeden Tag andere, über den Tag dieselben. */
export function helpsFor(date: DayKey, helps: string[], count = 3): string[] {
  const start = helps.length ? (Math.round(fromKey(date).getTime() / 86_400_000) * count) % helps.length : 0
  return Array.from({ length: Math.min(count, helps.length) }, (_, i) => helps[(start + i) % helps.length])
}
