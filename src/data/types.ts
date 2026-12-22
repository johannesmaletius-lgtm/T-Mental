/** Datum in Ortszeit, `YYYY-MM-DD`. Ein Tag beginnt um 4 Uhr (siehe lib/dates). */
export type DayKey = string

export type Level = 1 | 2 | 3 | 4 | 5

/** Eine Stimmung zu einer bestimmten Zeit. Ein Tag kann mehrere haben. */
export interface MoodMoment {
  at: number
  level: Level
}

/** Alles, was zu genau einem Tag gehört: Stimmung, Schlaf und Tagesrückblick. */
export interface Day {
  date: DayKey
  /** Die zuletzt gewählte Stimmung. Sie steht für den Tag. */
  mood: Level | null
  /** Wie sie sich über den Tag verändert hat */
  moods: MoodMoment[]
  energy: Level | null
  feelings: string[]
  influences: string[]
  /** Kurze Notiz zum Check-in */
  note: string
  /** Was von der eigenen Liste „Was mir guttut“ heute dran war */
  did: string[]
  sleepHours: number | null
  sleepQuality: Level | null
  /** Tagesrückblick */
  story: string
  good: string
  tomorrow: string
  /** Zeitpunkt, an dem der Tag abgeschlossen wurde */
  closedAt: number | null
  updatedAt: number
}

export type Confidence = 1 | 2 | 3

interface EntryBase {
  id: string
  date: DayKey
  createdAt: number
  updatedAt: number
}

export interface FreeEntry extends EntryBase {
  kind: 'free'
  /** Frage, mit der der Eintrag begonnen hat */
  prompt: string
  text: string
}
export interface GratitudeEntry extends EntryBase {
  kind: 'gratitude'
  items: string[]
}
export interface LearningEntry extends EntryBase {
  kind: 'learning'
  topic: string
  text: string
  confidence: Confidence | null
  /** Was noch unklar ist */
  open: string
}
export interface ThoughtEntry extends EntryBase {
  kind: 'thought'
  situation: string
  thought: string
  /** Wie sehr glaubst du das, in Prozent */
  beliefBefore: number
  pro: string
  contra: string
  reframe: string
  beliefAfter: number | null
}
export type ParkedWhen = 'morning' | 'noon' | 'evening'
export interface ParkedEntry extends EntryBase {
  kind: 'parked'
  text: string
  /** Ab wann er am nächsten Tag wieder auftaucht */
  when: ParkedWhen
}

export type Entry = FreeEntry | GratitudeEntry | LearningEntry | ThoughtEntry | ParkedEntry
export type EntryKind = Entry['kind']
export type EntryOf<K extends EntryKind> = Extract<Entry, { kind: K }>

export type SessionKind = 'breath' | 'meditation' | 'audio' | 'grounding' | 'sound'
/** Wie es nach einer Übung ist */
export type Effect = 'lighter' | 'same' | 'heavier'
export interface Session {
  id: string
  kind: SessionKind
  /** Welche Übung, z. B. `box` oder `bodyscan` */
  ref: string
  date: DayKey
  startedAt: number
  seconds: number
  effect: Effect | null
}
