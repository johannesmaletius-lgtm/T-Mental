import type { Day } from '../data/types'
import { NO_EXPERIENCE, refKey, type Experience } from './effects'

export type ExerciseRef =
  | { kind: 'breath'; id: string }
  | { kind: 'audio'; id: string }
  | { kind: 'meditation' }
  | { kind: 'grounding' }
  | { kind: 'thought' }
  | { kind: 'gratitude' }
  | { kind: 'sleep' }
  | { kind: 'helps' }

export interface Recommendation {
  exercise: ExerciseRef
  /** Ein kurzer Satz, warum gerade das */
  reason: string
}

const suggest = (exercise: ExerciseRef, reason: string): Recommendation => ({ exercise, reason })
const CALM = suggest({ kind: 'breath', id: 'calm' }, 'Zwei Minuten, die immer passen.')
const SIGH = suggest({ kind: 'breath', id: 'sigh' }, 'Nimmt schnell etwas Druck raus.')
const GROUNDING = suggest({ kind: 'grounding' }, 'Bringt dich zurück ins Hier und Jetzt.')
const HEAR = suggest({ kind: 'audio', id: 'hear' }, 'Nur zuhören, ganz ohne Atemübung.')
const ARRIVE = suggest({ kind: 'audio', id: 'arrive' }, 'Eine kurze Pause, ohne etwas zu müssen.')
const KIND = suggest({ kind: 'audio', id: 'kind' }, 'Ein paar freundliche Minuten für dich.')
const HELPS = suggest({ kind: 'helps' }, 'Kleine Dinge, die an schweren Tagen gehen.')

const isNight = (hour: number) => hour >= 22 || hour < 4

/** Was zum Moment passt, das Naheliegendste zuerst: erst Akutes, dann Schweres, dann Müdigkeit, dann Schönes. */
function fitting(day: Pick<Day, 'mood' | 'energy' | 'feelings'> | undefined, hour: number): Recommendation[] {
  const feels = (...ids: string[]) => ids.some((id) => day?.feelings.includes(id))

  if (feels('anxious', 'overwhelmed')) return [GROUNDING, HEAR, CALM]
  if (feels('stressed', 'angry')) return [SIGH, CALM, GROUNDING]
  if (isNight(hour)) return [suggest({ kind: 'sleep' }, 'Es ist spät. Zeit, langsam runterzukommen.')]
  if (feels('restless')) return [suggest({ kind: 'breath', id: 'calm' }, 'Hilft, wenn du unruhig bist.'), GROUNDING, HEAR]
  if (feels('sad', 'lonely')) return [KIND, HEAR]
  if (feels('exhausted') || day?.energy === 1) return [ARRIVE, HEAR]
  if (day?.mood && day.mood <= 2) return [suggest({ kind: 'thought' }, 'Schau dir an, was dich gerade beschäftigt.')]
  if (day?.mood && day.mood >= 4) return [suggest({ kind: 'gratitude' }, 'Halt fest, was heute gut ist.')]
  if (hour >= 19) return [suggest({ kind: 'audio', id: 'letgo' }, 'Ein ruhiger Übergang in den Abend.'), CALM]
  return [CALM, HEAR, ARRIVE]
}

/** Schlägt vor, was passt. Was zuletzt schwerer gemacht hat, fällt weg. Was gutgetan hat, geht vor. */
export function recommend(day: Pick<Day, 'mood' | 'energy' | 'feelings'> | undefined, hour: number, { liked, heavy }: Experience = NO_EXPERIENCE): Recommendation {
  const known = (keys: ReadonlySet<string>) => (r: Recommendation) => keys.has(refKey(r.exercise) ?? '')
  const possible = fitting(day, hour).filter((r) => !known(heavy)(r))
  const favourite = possible.find(known(liked))
  if (favourite) return { ...favourite, reason: 'Hat dir schon gutgetan.' }
  return possible[0] ?? HELPS
}
