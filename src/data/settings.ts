import { useSyncExternalStore } from 'react'

export interface Settings {
  onboarded: boolean
  name: string
  theme: 'system' | 'light' | 'dark'
  /** Leise Töne bei Übungen */
  chimes: boolean
  /** Sprechtempo der geführten Audios */
  speechRate: number
  lastBackupAt: number | null
}
export const DEFAULT_SETTINGS: Settings = {
  onboarded: false,
  name: '',
  theme: 'system',
  chimes: true,
  speechRate: 0.9,
  lastBackupAt: null,
}

const KEY = 't-mental:settings'
const listeners = new Set<() => void>()

/** Übernimmt nur bekannte Felder mit passendem Typ. */
export function cleanSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  return {
    onboarded: typeof r.onboarded === 'boolean' ? r.onboarded : d.onboarded,
    name: typeof r.name === 'string' ? r.name.slice(0, 40) : d.name,
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : d.theme,
    chimes: typeof r.chimes === 'boolean' ? r.chimes : d.chimes,
    speechRate: typeof r.speechRate === 'number' && r.speechRate >= 0.5 && r.speechRate <= 1.5 ? r.speechRate : d.speechRate,
    lastBackupAt: typeof r.lastBackupAt === 'number' ? r.lastBackupAt : d.lastBackupAt,
  }
}

function read(): Settings {
  try {
    return cleanSettings(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}
let current = read()

export const getSettings = () => current

export function setSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    // Ohne Speicher gelten die Einstellungen bis zum Schließen.
  }
  listeners.forEach((l) => l())
}

export function resetSettings() {
  current = { ...DEFAULT_SETTINGS }
  try {
    localStorage.removeItem(KEY)
  } catch {
    // siehe oben
  }
  listeners.forEach((l) => l())
}

export function useSettings(): Settings {
  return useSyncExternalStore((l) => {
    listeners.add(l)
    return () => listeners.delete(l)
  }, getSettings)
}
