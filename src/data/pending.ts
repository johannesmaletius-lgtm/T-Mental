import { saveDay, type DayPatch } from './days'
import { putEntry } from './entries'
import type { DayKey, Entry } from './types'

/*
 * Sicherheitsnetz beim Schreiben: Die Datenbank speichert mit kurzer Verzögerung und braucht
 * dafür einen Moment. Wird die App genau dann geschlossen, wäre der letzte Satz weg.
 * Deshalb landet jede Änderung sofort im localStorage und wird beim nächsten Start nachgeholt.
 */
export type Pending = { type: 'entry'; entry: Entry } | { type: 'day'; date: DayKey; patch: DayPatch }

const PREFIX = 't-mental:pending:'
const keyOf = (p: Pending) => PREFIX + (p.type === 'entry' ? `entry:${p.entry.id}` : `day:${p.date}:${Object.keys(p.patch).sort().join()}`)

function pendingKeys(): string[] {
  try {
    return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).filter((k) => k.startsWith(PREFIX))
  } catch {
    return []
  }
}

export function stash(p: Pending) {
  try {
    localStorage.setItem(keyOf(p), JSON.stringify(p))
  } catch {
    // Voll oder gesperrt: Dann bleibt das verzögerte Speichern allein.
  }
}
export function unstash(p: Pending) {
  try {
    localStorage.removeItem(keyOf(p))
  } catch {
    // siehe oben
  }
}
export const clearPending = () => pendingKeys().forEach((k) => localStorage.removeItem(k))

const write = (p: Pending) => (p.type === 'entry' ? putEntry(p.entry) : saveDay(p.date, p.patch))

/** Speichert endgültig. Wurde inzwischen weitergeschrieben, bleibt die neuere Fassung im Netz. */
export async function commit(p: Pending) {
  await write(p)
  try {
    if (localStorage.getItem(keyOf(p)) === JSON.stringify(p)) unstash(p)
  } catch {
    // siehe oben
  }
}

/** Beim Start, bevor etwas angezeigt wird */
export async function recoverPending() {
  for (const key of pendingKeys()) {
    try {
      await write(JSON.parse(localStorage.getItem(key)!) as Pending)
    } catch {
      // Unlesbar. Behalten würde nur jeden weiteren Start stören.
    }
    localStorage.removeItem(key)
  }
}
