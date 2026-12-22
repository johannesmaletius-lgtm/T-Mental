import type { Day } from '../data/types'

export type ExerciseRef =
  | { kind: 'breath'; id: string }
  | { kind: 'audio'; id: string }
  | { kind: 'meditation' }
  | { kind: 'grounding' }
  | { kind: 'thought' }
  | { kind: 'gratitude' }
  | { kind: 'sleep' }

export interface Recommendation {
  exercise: ExerciseRef
  /** Ein kurzer Satz, warum gerade das */
  reason: string
}

const isNight = (hour: number) => hour >= 22 || hour < 4

/** Die erste passende Regel gewinnt: erst Akutes, dann Schweres, dann Müdigkeit, dann Schönes. */
export function recommend(day: Pick<Day, 'mood' | 'energy' | 'feelings'> | undefined, hour: number): Recommendation {
  const feels = (...ids: string[]) => ids.some((id) => day?.feelings.includes(id))

  if (feels('anxious', 'overwhelmed')) return { exercise: { kind: 'grounding' }, reason: 'Bringt dich zurück ins Hier und Jetzt.' }
  if (feels('stressed', 'angry')) return { exercise: { kind: 'breath', id: 'sigh' }, reason: 'Nimmt schnell etwas Druck raus.' }
  if (isNight(hour)) return { exercise: { kind: 'sleep' }, reason: 'Es ist spät. Zeit, langsam runterzukommen.' }
  if (feels('restless')) return { exercise: { kind: 'breath', id: 'calm' }, reason: 'Hilft, wenn du unruhig bist.' }
  if (feels('sad', 'lonely')) return { exercise: { kind: 'audio', id: 'kind' }, reason: 'Ein paar freundliche Minuten für dich.' }
  if (feels('exhausted') || day?.energy === 1) return { exercise: { kind: 'audio', id: 'arrive' }, reason: 'Eine kurze Pause, ohne etwas zu müssen.' }
  if (day?.mood && day.mood <= 2) return { exercise: { kind: 'thought' }, reason: 'Schau dir an, was dich gerade beschäftigt.' }
  if (day?.mood && day.mood >= 4) return { exercise: { kind: 'gratitude' }, reason: 'Halt fest, was heute gut ist.' }
  if (hour >= 19) return { exercise: { kind: 'audio', id: 'letgo' }, reason: 'Ein ruhiger Übergang in den Abend.' }
  return { exercise: { kind: 'breath', id: 'calm' }, reason: 'Zwei Minuten, die immer passen.' }
}
