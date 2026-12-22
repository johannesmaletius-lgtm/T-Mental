import type { Level, MoodMoment, ParkedWhen } from '../data/types'
import { DAY_STARTS_AT } from './dates'

/** Wer sich gleich danach umentscheidet, hat sich vertippt. */
const CORRECTION_MS = 10 * 60_000
/** Danach fragt „Heute“ noch einmal nach. */
export const ASK_AGAIN_MS = 2 * 60 * 60_000

/** Hält fest, wie sich die Stimmung über den Tag verändert. */
export function addMoment(moods: MoodMoment[], level: Level, now: number): MoodMoment[] {
  const last = moods.at(-1)
  if (last && now - last.at < CORRECTION_MS) return [...moods.slice(0, -1), { ...last, level }]
  return [...moods, { at: now, level }]
}

const DUE: Record<ParkedWhen, number> = { morning: 0, noon: 12, evening: 17 }

/** Ist es am nächsten Tag schon Zeit für den geparkten Gedanken? */
export const isDue = (when: ParkedWhen, hour: number) => hour < DAY_STARTS_AT || hour >= DUE[when]
