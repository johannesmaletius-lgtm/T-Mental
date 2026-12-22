import type { Day, DayKey, Entry, EntryKind, EntryOf } from './types'

export const emptyDay = (date: DayKey): Day => ({
  date,
  mood: null,
  moods: [],
  energy: null,
  feelings: [],
  influences: [],
  note: '',
  did: [],
  sleepHours: null,
  sleepQuality: null,
  story: '',
  good: '',
  tomorrow: '',
  closedAt: null,
  updatedAt: 0,
})

/** Ergänzt Felder, die es beim Speichern noch nicht gab. */
export const fullDay = (day: Day): Day => ({ ...emptyDay(day.date), ...day })

type Fields<K extends EntryKind> = Omit<EntryOf<K>, 'id' | 'date' | 'createdAt' | 'updatedAt'>

export const ENTRY_DEFAULTS: { [K in EntryKind]: Fields<K> } = {
  free: { kind: 'free', prompt: '', text: '' },
  gratitude: { kind: 'gratitude', items: ['', '', ''] },
  learning: { kind: 'learning', topic: '', text: '', confidence: null, open: '' },
  thought: { kind: 'thought', situation: '', thought: '', beliefBefore: 70, pro: '', contra: '', reframe: '', beliefAfter: null },
  parked: { kind: 'parked', text: '', when: 'morning' },
}

export const fullEntry = (entry: Entry): Entry => ({ ...ENTRY_DEFAULTS[entry.kind], ...entry }) as Entry

export function emptyEntry<K extends EntryKind>(kind: K, date: DayKey): EntryOf<K> {
  return { ...structuredClone(ENTRY_DEFAULTS[kind]), id: '', date, createdAt: 0, updatedAt: 0 } as unknown as EntryOf<K>
}
