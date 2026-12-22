import { VOICES, type VoiceId } from '../content/guided'
import { createStore } from '../lib/store'

export interface Settings {
  onboarded: boolean
  name: string
  /** Leise Töne bei Übungen */
  chimes: boolean
  /** Wer die geführten Audios spricht */
  voice: VoiceId
  /** Sprechtempo der geführten Audios */
  speechRate: number
  lastBackupAt: number | null
  /** Die eigene Liste „Was mir guttut“ */
  helps: string[]
}
export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  name: '',
  chimes: true,
  voice: VOICES[0].id,
  speechRate: 0.9,
  lastBackupAt: null,
  helps: [],
}

/** Ohne Leeres und ohne Doppeltes, auch bei anderer Groß- und Kleinschreibung */
export function mergeHelps(items: string[]): string[] {
  const byText = new Map<string, string>()
  for (const item of items) {
    const text = item.trim().slice(0, 60)
    const key = text.toLocaleLowerCase('de-DE')
    if (text && !byText.has(key)) byText.set(key, text)
  }
  return [...byText.values()]
}

const KEY = 't-mental:settings'

/** Übernimmt nur bekannte Felder mit passendem Typ. */
export function cleanSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  return {
    onboarded: typeof r.onboarded === 'boolean' ? r.onboarded : d.onboarded,
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : d.name,
    chimes: typeof r.chimes === 'boolean' ? r.chimes : d.chimes,
    voice: VOICES.find((v) => v.id === r.voice)?.id ?? d.voice,
    speechRate: typeof r.speechRate === 'number' && r.speechRate >= 0.5 && r.speechRate <= 1.5 ? r.speechRate : d.speechRate,
    lastBackupAt: typeof r.lastBackupAt === 'number' ? r.lastBackupAt : d.lastBackupAt,
    helps: Array.isArray(r.helps) ? mergeHelps(r.helps.filter((h) => typeof h === 'string')) : d.helps,
  }
}

function read(): Settings {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}
const store = createStore(read())

export const getSettings = store.get
export const useSettings = store.use

export function setSettings(patch: Partial<Settings>) {
  store.set({ ...store.get(), ...patch })
  try {
    localStorage.setItem(KEY, JSON.stringify(store.get()))
  } catch {
    // Ohne Speicher gelten die Einstellungen bis zum Schließen.
  }
}

export const addHelp = (text: string) => setSettings({ helps: mergeHelps([...getSettings().helps, text]) })
export const removeHelp = (text: string) => setSettings({ helps: getSettings().helps.filter((h) => h !== text) })

export function resetSettings() {
  store.set({ ...DEFAULT_SETTINGS })
  try {
    localStorage.removeItem(KEY)
  } catch {
    // siehe oben
  }
}
