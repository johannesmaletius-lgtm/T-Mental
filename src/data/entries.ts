import { dayKey } from '../lib/dates'
import { isEmptyEntry } from '../lib/feed'
import { db } from './db'
import { emptyEntry, fullEntry } from './defaults'
import type { DayKey, Entry, EntryKind, EntryOf } from './types'

export const newId = () =>
  typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

/** Legt einen Eintrag nur im Arbeitsspeicher an. Gespeichert wird erst mit `putEntry`. */
export function draftEntry<K extends EntryKind>(kind: K, patch: Partial<EntryOf<K>> = {}, date: DayKey = dayKey()): EntryOf<K> {
  const now = Date.now()
  return { ...emptyEntry(kind, date), ...patch, id: newId(), createdAt: now, updatedAt: now }
}

/** Speichert den Eintrag. Ist er leer, wird er stattdessen entfernt. */
export async function putEntry(entry: Entry): Promise<void> {
  if (isEmptyEntry(entry)) await db.entries.delete(entry.id)
  else await db.entries.put({ ...entry, updatedAt: Date.now() })
}
export async function getEntry(id: string): Promise<Entry | undefined> {
  const entry = await db.entries.get(id)
  return entry && fullEntry(entry)
}

export async function removeEntry(id: string): Promise<Entry | undefined> {
  const entry = await db.entries.get(id)
  await db.entries.delete(id)
  return entry
}
export const restoreEntry = (entry: Entry) => db.entries.put(entry)
