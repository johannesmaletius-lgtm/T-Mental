import type { Session } from '../data/types'
import type { ExerciseRef } from './recommend'

/** Was sich aus „leichter, gleich, schwerer“ nach den Übungen ergibt. Schlüssel wie bei `refKey`. */
export interface Experience {
  /** Hat mehrmals leichter gemacht */
  liked: ReadonlySet<string>
  /** Hat zuletzt schwerer gemacht */
  heavy: ReadonlySet<string>
}
export const NO_EXPERIENCE: Experience = { liked: new Set(), heavy: new Set() }

/** Einmal kann Zufall sein. */
const LIKED_AFTER = 2
/** Älteres zählt nicht mehr. */
const REMEMBERED = 5

export function experience(sessions: Session[]): Experience {
  const rated = new Map<string, Session[]>()
  for (const s of [...sessions].sort((a, b) => a.startedAt - b.startedAt)) {
    if (s.effect) rated.set(`${s.kind}:${s.ref}`, [...(rated.get(`${s.kind}:${s.ref}`) ?? []), s].slice(-REMEMBERED))
  }
  const liked = new Set<string>()
  const heavy = new Set<string>()
  for (const [key, list] of rated) {
    if (list.at(-1)!.effect === 'heavier') heavy.add(key)
    else if (list.filter((s) => s.effect === 'lighter').length >= LIKED_AFTER) liked.add(key)
  }
  return { liked, heavy }
}

/** `null`, wenn es zu dieser Übung keine Rückmeldung gibt */
export function refKey(ref: ExerciseRef): string | null {
  switch (ref.kind) {
    case 'breath':
    case 'audio':
      return `${ref.kind}:${ref.id}`
    case 'meditation':
      return 'meditation:silence'
    case 'grounding':
      return 'grounding:54321'
    default:
      return null
  }
}
