import type { Level } from '../data/types'

export const MOODS: { level: Level; label: string }[] = [
  { level: 1, label: 'Schlecht' },
  { level: 2, label: 'Eher schlecht' },
  { level: 3, label: 'Mittel' },
  { level: 4, label: 'Gut' },
  { level: 5, label: 'Sehr gut' },
]
export const moodLabel = (level: number) => MOODS[Math.min(5, Math.max(1, Math.round(level))) - 1].label

export const ENERGY_LABELS = ['Leer', 'Müde', 'Okay', 'Wach', 'Voll da'] as const
export const SLEEP_LABELS = ['Schlecht', 'Unruhig', 'Okay', 'Gut', 'Tief'] as const

export interface Option {
  id: string
  label: string
}

export const FEELINGS: (Option & { tone: 'light' | 'heavy' })[] = [
  { id: 'calm', label: 'Ruhig', tone: 'light' },
  { id: 'happy', label: 'Fröhlich', tone: 'light' },
  { id: 'grateful', label: 'Dankbar', tone: 'light' },
  { id: 'proud', label: 'Stolz', tone: 'light' },
  { id: 'motivated', label: 'Motiviert', tone: 'light' },
  { id: 'connected', label: 'Verbunden', tone: 'light' },
  { id: 'relieved', label: 'Erleichtert', tone: 'light' },
  { id: 'stressed', label: 'Gestresst', tone: 'heavy' },
  { id: 'restless', label: 'Unruhig', tone: 'heavy' },
  { id: 'anxious', label: 'Ängstlich', tone: 'heavy' },
  { id: 'overwhelmed', label: 'Überfordert', tone: 'heavy' },
  { id: 'sad', label: 'Traurig', tone: 'heavy' },
  { id: 'lonely', label: 'Einsam', tone: 'heavy' },
  { id: 'angry', label: 'Wütend', tone: 'heavy' },
  { id: 'exhausted', label: 'Erschöpft', tone: 'heavy' },
  { id: 'bored', label: 'Gelangweilt', tone: 'heavy' },
]

/** `phrase` beginnt den Satz im Verlauf: „An Tagen mit Sport …“ */
export const INFLUENCES: (Option & { phrase: string })[] = [
  { id: 'work', label: 'Arbeit', phrase: 'An Tagen mit Arbeit' },
  { id: 'school', label: 'Schule', phrase: 'An Schultagen' },
  { id: 'learning', label: 'Lernen', phrase: 'An Tagen, an denen du gelernt hast,' },
  { id: 'friends', label: 'Freunde', phrase: 'An Tagen mit Freunden' },
  { id: 'family', label: 'Familie', phrase: 'An Tagen mit Familie' },
  { id: 'love', label: 'Beziehung', phrase: 'An Tagen, an denen deine Beziehung wichtig war,' },
  { id: 'sport', label: 'Sport', phrase: 'An Tagen mit Sport' },
  { id: 'outside', label: 'Draußen', phrase: 'An Tagen draußen' },
  { id: 'food', label: 'Essen', phrase: 'An Tagen, an denen Essen eine Rolle spielte,' },
  { id: 'health', label: 'Gesundheit', phrase: 'An Tagen, an denen Gesundheit Thema war,' },
  { id: 'money', label: 'Geld', phrase: 'An Tagen, an denen Geld Thema war,' },
  { id: 'hobby', label: 'Hobby', phrase: 'An Tagen mit Zeit für dein Hobby' },
  { id: 'alone', label: 'Zeit für mich', phrase: 'An Tagen mit Zeit für dich' },
  { id: 'screen', label: 'Viel Bildschirm', phrase: 'An Tagen mit viel Bildschirm' },
  { id: 'travel', label: 'Unterwegs', phrase: 'An Tagen unterwegs' },
  { id: 'weather', label: 'Wetter', phrase: 'An Tagen, an denen das Wetter eine Rolle spielte,' },
]

const labels = new Map([...FEELINGS, ...INFLUENCES].map((o) => [o.id, o.label]))
export const labelOf = (id: string) => labels.get(id) ?? id
