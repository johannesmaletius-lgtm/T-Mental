import { Dexie, type EntityTable } from 'dexie'
import type { Day, Entry, Session } from './types'

export class Database extends Dexie {
  days!: EntityTable<Day, 'date'>
  entries!: EntityTable<Entry, 'id'>
  sessions!: EntityTable<Session, 'id'>

  constructor(options?: { indexedDB: IDBFactory; IDBKeyRange: typeof IDBKeyRange }) {
    super('t-mental', options)
    // Neue Felder brauchen keine neue Version. Nur geänderte Schlüssel oder Indizes.
    this.version(1).stores({
      days: 'date',
      entries: 'id, date, kind, createdAt',
      sessions: 'id, date',
    })
  }
}

export let db = new Database()

/** Nur für die Vorschau im Browser, wenn kein dauerhafter Speicher erlaubt ist. */
export function setDatabase(next: Database) {
  db = next
}

/** Prüft, ob dieses Gerät überhaupt speichern darf (z. B. nicht in manchen privaten Fenstern). */
export async function openDatabase(): Promise<boolean> {
  try {
    await db.open()
    return true
  } catch {
    return false
  }
}

/** Bittet den Browser, die Daten nicht von selbst aufzuräumen. */
export async function keepStorage(): Promise<void> {
  try {
    if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.()
  } catch {
    // Kein Problem: Als Homescreen-App bleiben die Daten auch ohne diese Zusage liegen.
  }
}
