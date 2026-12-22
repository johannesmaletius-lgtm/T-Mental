import { addMoment } from '../lib/moods'
import { db } from './db'
import { emptyDay, fullDay } from './defaults'
import type { Day, DayKey, Level } from './types'

export type DayPatch = Partial<Omit<Day, 'date' | 'updatedAt'>>

export async function getDay(date: DayKey): Promise<Day> {
  const day = await db.days.get(date)
  return day ? fullDay(day) : emptyDay(date)
}

/** Ändert nur die übergebenen Felder. Alles andere am Tag bleibt, wie es ist. */
export function saveDay(date: DayKey, patch: DayPatch): Promise<void> {
  return db.transaction('rw', db.days, async () => {
    await db.days.put({ ...(await getDay(date)), ...patch, date, updatedAt: Date.now() })
  })
}

/** Stimmung von jetzt. Frühere Stimmungen des Tages bleiben sichtbar. */
export function logMood(date: DayKey, level: Level, now = Date.now()): Promise<void> {
  return db.transaction('rw', db.days, async () => {
    await saveDay(date, { mood: level, moods: addMoment((await getDay(date)).moods, level, now) })
  })
}

/** Löscht den Tag samt Stimmung und Rückblick. Zurück kommt, was gelöscht wurde. */
export async function removeDay(date: DayKey): Promise<Day | undefined> {
  const day = await db.days.get(date)
  await db.days.delete(date)
  return day
}
export const restoreDay = (day: Day) => db.days.put(day)
