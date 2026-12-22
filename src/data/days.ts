import { db } from './db'
import { emptyDay } from './defaults'
import type { Day, DayKey } from './types'

export type DayPatch = Partial<Omit<Day, 'date' | 'updatedAt'>>

export const getDay = async (date: DayKey): Promise<Day> => (await db.days.get(date)) ?? emptyDay(date)

/** Ändert nur die übergebenen Felder. Alles andere am Tag bleibt, wie es ist. */
export function saveDay(date: DayKey, patch: DayPatch): Promise<void> {
  return db.transaction('rw', db.days, async () => {
    await db.days.put({ ...(await getDay(date)), ...patch, date, updatedAt: Date.now() })
  })
}

/** Löscht den Tag samt Stimmung und Rückblick. Zurück kommt, was gelöscht wurde. */
export async function removeDay(date: DayKey): Promise<Day | undefined> {
  const day = await db.days.get(date)
  await db.days.delete(date)
  return day
}
export const restoreDay = (day: Day) => db.days.put(day)
