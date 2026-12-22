import { ENERGY_LABELS, labelOf, moodLabel } from '../content/feelings'
import { formatLongDay, formatTime } from '../lib/dates'
import { dayTexts, isEmptyEntry } from '../lib/feed'
import { db } from './db'
import { ENTRY_DEFAULTS, emptyDay, fullDay, fullEntry } from './defaults'
import { clearPending } from './pending'
import { cleanSettings, getSettings, mergeHelps, resetSettings, setSettings, type Settings } from './settings'
import type { Day, Effect, Entry, EntryKind, ParkedWhen, Session, SessionKind } from './types'

export interface Backup {
  app: 't-mental'
  version: 1
  exportedAt: number
  days: Day[]
  entries: Entry[]
  sessions: Session[]
  settings: Settings
}

export async function exportBackup(): Promise<Backup> {
  const [days, entries, sessions] = await Promise.all([db.days.toArray(), db.entries.toArray(), db.sessions.toArray()])
  return { app: 't-mental', version: 1, exportedAt: Date.now(), days: days.map(fullDay), entries: entries.map(fullEntry), sessions, settings: getSettings() }
}

// ── Prüfen ──────────────────────────────────────────────────────────────────

export class BackupError extends Error {}

type Raw = Record<string, unknown>
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v)
const isKey = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isScale = (v: unknown, max: number) => v === null || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max)
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0

const KINDS = Object.keys(ENTRY_DEFAULTS) as EntryKind[]
const SESSION_KINDS: SessionKind[] = ['breath', 'meditation', 'audio', 'grounding', 'sound']
const EFFECTS: Effect[] = ['lighter', 'same', 'heavier']
const WHENS: ParkedWhen[] = ['morning', 'noon', 'evening']
const isMoment = (v: unknown) => isObject(v) && isNumber(v.at) && v.level !== null && isScale(v.level, 5)

/** Übernimmt nur bekannte Felder. Fehlende kommen aus den Vorgaben, damit alte Sicherungen lesbar bleiben. */
function pick<T extends object>(defaults: T, raw: Raw): T {
  return Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, k in raw ? raw[k] : v])) as T
}

function parseDay(raw: unknown): Day | null {
  if (!isObject(raw) || !isKey(raw.date)) return null
  const d = pick(emptyDay(raw.date), raw)
  const ok =
    [d.mood, d.energy, d.sleepQuality].every((v) => isScale(v, 5)) &&
    [d.note, d.story, d.good, d.tomorrow].every((v) => typeof v === 'string') &&
    isStrings(d.feelings) &&
    isStrings(d.influences) &&
    isStrings(d.did) &&
    Array.isArray(d.moods) &&
    d.moods.every(isMoment) &&
    (d.sleepHours === null || (isNumber(d.sleepHours) && d.sleepHours >= 0 && d.sleepHours <= 24)) &&
    (d.closedAt === null || isNumber(d.closedAt)) &&
    isNumber(d.updatedAt)
  return ok ? d : null
}

function parseEntry(raw: unknown): Entry | null {
  if (!isObject(raw) || !isId(raw.id) || !isKey(raw.date) || !KINDS.includes(raw.kind as EntryKind)) return null
  if (!isNumber(raw.createdAt) || !isNumber(raw.updatedAt)) return null
  const defaults = ENTRY_DEFAULTS[raw.kind as EntryKind]
  const e = { ...pick(defaults, raw), id: raw.id, date: raw.date, createdAt: raw.createdAt, updatedAt: raw.updatedAt } as Entry
  const textsOk = Object.entries(defaults).every(([k, v]) => typeof v !== 'string' || typeof (e as unknown as Raw)[k] === 'string')
  if (!textsOk) return null
  if (e.kind === 'gratitude' && !isStrings(e.items)) return null
  if (e.kind === 'learning' && !isScale(e.confidence, 3)) return null
  if (e.kind === 'parked' && !WHENS.includes(e.when)) return null
  if (e.kind === 'thought' && (!isNumber(e.beliefBefore) || !(e.beliefAfter === null || isNumber(e.beliefAfter)))) return null
  return e
}

function parseSession(raw: unknown): Session | null {
  if (!isObject(raw) || !isId(raw.id) || !isKey(raw.date) || !SESSION_KINDS.includes(raw.kind as SessionKind)) return null
  if (typeof raw.ref !== 'string' || !isNumber(raw.startedAt) || !isNumber(raw.seconds)) return null
  const effect = raw.effect ?? null
  if (effect !== null && !EFFECTS.includes(effect as Effect)) return null
  return { id: raw.id, kind: raw.kind as SessionKind, ref: raw.ref, date: raw.date, startedAt: raw.startedAt, seconds: raw.seconds, effect: effect as Effect | null }
}

function parseList<T>(raw: unknown, parse: (v: unknown) => T | null): T[] {
  if (!Array.isArray(raw)) throw new BackupError('Die Datei ist unvollständig. Es wurde nichts verändert.')
  return raw.map((item) => {
    const parsed = parse(item)
    if (!parsed) throw new BackupError('Die Datei ist beschädigt. Es wurde nichts verändert.')
    return parsed
  })
}

export function parseBackup(json: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new BackupError('Das ist keine Sicherung von T-Mental.')
  }
  if (!isObject(raw) || raw.app !== 't-mental') throw new BackupError('Das ist keine Sicherung von T-Mental.')
  if (raw.version !== 1) throw new BackupError('Diese Sicherung stammt aus einer neueren Version der App.')
  return {
    app: 't-mental',
    version: 1,
    exportedAt: isNumber(raw.exportedAt) ? raw.exportedAt : 0,
    days: parseList(raw.days, parseDay),
    entries: parseList(raw.entries, parseEntry),
    sessions: parseList(raw.sessions, parseSession),
    settings: cleanSettings(raw.settings),
  }
}

/** Fügt eine Sicherung hinzu. Gibt es etwas schon, bleibt die neuere Fassung. */
export async function importBackup(json: string): Promise<{ days: number; entries: number }> {
  const backup = parseBackup(json)
  return db.transaction('rw', db.days, db.entries, db.sessions, async () => {
    const newer = <T extends { updatedAt: number }>(incoming: T[], existing: (T | undefined)[]) =>
      incoming.filter((item, i) => !existing[i] || existing[i].updatedAt < item.updatedAt)
    const days = newer(backup.days, await db.days.bulkGet(backup.days.map((d) => d.date)))
    const entries = newer(backup.entries, await db.entries.bulkGet(backup.entries.map((e) => e.id)))
    await db.days.bulkPut(days)
    await db.entries.bulkPut(entries)
    await db.sessions.bulkPut(backup.sessions)
    return { days: days.length, entries: entries.length }
  }).then((counts) => {
    if (!getSettings().name && backup.settings.name) setSettings({ name: backup.settings.name })
    setSettings({ helps: mergeHelps([...getSettings().helps, ...backup.settings.helps]) })
    return counts
  })
}

// ── Lesbarer Text ───────────────────────────────────────────────────────────

const ENTRY_TITLES: Record<EntryKind, string> = {
  free: 'Geschrieben',
  gratitude: 'Dankbar für',
  learning: 'Gelernt',
  thought: 'Gedanken-Check',
  parked: 'Gedanke geparkt',
}

function entryLines(e: Entry): string[] {
  const field = (label: string, value: string) => (value.trim() ? [`${label}: ${value.trim()}`] : [])
  switch (e.kind) {
    case 'free':
      return [...field('Frage', e.prompt), e.text.trim()]
    case 'gratitude':
      return e.items.filter((i) => i.trim()).map((i) => `– ${i.trim()}`)
    case 'learning':
      return [...field('Thema', e.topic), ...(e.text.trim() ? [e.text.trim()] : []), ...field('Noch offen', e.open)]
    case 'thought':
      return [
        ...field('Situation', e.situation),
        ...field('Gedanke', e.thought),
        ...field('Spricht dafür', e.pro),
        ...field('Spricht dagegen', e.contra),
        ...field('Neuer Blick', e.reframe),
      ]
    case 'parked':
      return [e.text.trim()]
  }
}

function dayLines(d: Day): string[] {
  const lines: string[] = []
  if (d.mood) lines.push(`Stimmung: ${moodLabel(d.mood)}${d.energy ? `, Energie: ${ENERGY_LABELS[d.energy - 1]}` : ''}`)
  if (d.feelings.length) lines.push(`Gefühle: ${d.feelings.map(labelOf).join(', ')}`)
  if (d.influences.length) lines.push(`Einflüsse: ${d.influences.map(labelOf).join(', ')}`)
  if (d.moods.length > 1) lines.push(`Im Lauf des Tages: ${d.moods.map((m) => `${formatTime(m.at)} ${moodLabel(m.level)}`).join(', ')}`)
  if (d.did.length) lines.push(`Gutgetan: ${d.did.join(', ')}`)
  if (d.sleepHours !== null) lines.push(`Schlaf: ${String(d.sleepHours).replace('.', ',')} Stunden`)
  const texts: [string, string][] = [['Notiz', d.note], ['Mein Tag', d.story], ['Gut war', d.good], ['Für morgen', d.tomorrow]]
  for (const [label, text] of texts) if (text.trim()) lines.push(`${label}: ${text.trim()}`)
  return lines
}

export function backupToText({ days, entries }: Pick<Backup, 'days' | 'entries'>): string {
  const byDate = new Map<string, string[]>()
  const add = (date: string, lines: string[]) => lines.length && byDate.set(date, [...(byDate.get(date) ?? []), ...lines, ''])
  for (const d of days) if (dayTexts(d).length || dayLines(d).length) add(d.date, dayLines(d))
  for (const e of [...entries].sort((a, b) => a.createdAt - b.createdAt)) {
    if (!isEmptyEntry(e)) add(e.date, [`${ENTRY_TITLES[e.kind]} (${formatTime(e.createdAt)})`, ...entryLines(e)])
  }
  const sections = [...byDate]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, lines]) => [`${formatLongDay(date)} ${date.slice(0, 4)}`, '', ...lines].join('\n'))
  return ['T-Mental Tagebuch', '', ...sections].join('\n')
}
export const exportText = async () => backupToText(await exportBackup())

// ── Löschen ─────────────────────────────────────────────────────────────────

export async function eraseEverything(): Promise<void> {
  await db.transaction('rw', db.days, db.entries, db.sessions, async () => {
    await Promise.all([db.days.clear(), db.entries.clear(), db.sessions.clear()])
  })
  clearPending()
  resetSettings()
}

