import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db } from './db'
import { getDay } from './days'
import { fullDay, fullEntry } from './defaults'
import type { Day, DayKey, Entry, Session } from './types'

/* `undefined` heißt immer: wird noch geladen. */
export const useDay = (date: DayKey): Day | undefined => {
  const day = useLiveQuery(() => getDay(date), [date])
  return day?.date === date ? day : undefined
}
export const useDays = (): Day[] | undefined => useLiveQuery(async () => (await db.days.toArray()).map(fullDay), [])
export const useEntries = (): Entry[] | undefined => useLiveQuery(async () => (await db.entries.toArray()).map(fullEntry), [])
export const useEntriesOn = (date: DayKey): Entry[] | undefined => useLiveQuery(async () => (await db.entries.where('date').equals(date).sortBy('createdAt')).map(fullEntry), [date])
export const useSessions = (): Session[] | undefined => useLiveQuery(() => db.sessions.toArray(), [])
export const useSessionsOn = (date: DayKey): Session[] | undefined => useLiveQuery(() => db.sessions.where('date').equals(date).toArray(), [date])

/** Lädt einmal, z. B. als Startwert für ein Formular. `null` = nicht gefunden. */
export function useOnce<T>(load: () => Promise<T | undefined>): T | null | undefined {
  const [value, setValue] = useState<T | null>()
  useEffect(() => {
    let current = true
    void load().then((v) => current && setValue(v ?? null))
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return value
}
