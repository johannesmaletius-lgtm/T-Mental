import type { Day, Entry, EntryKind, EntryOf } from '../data/types'
import { emptyDay, emptyEntry } from '../data/defaults'

/** Kurzschreibweise für Tests */
export const day = (date: string, patch: Partial<Day> = {}): Day => ({ ...emptyDay(date), ...patch })

let counter = 0
export function entry<K extends EntryKind>(kind: K, date: string, patch: Partial<EntryOf<K>> = {}): Entry {
  counter++
  return { ...emptyEntry(kind, date), id: `e${counter}`, createdAt: counter, updatedAt: counter, ...patch } as Entry
}
