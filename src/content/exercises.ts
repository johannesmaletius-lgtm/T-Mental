import type { IconName } from '../design/icons'
import { guidedSeconds } from '../audio/guided'
import type { Session } from '../data/types'
import { totalSeconds } from '../lib/breathing'
import { formatMinutes } from '../lib/dates'
import type { ExerciseRef } from '../lib/recommend'
import { openModal, push } from '../nav/nav'
import { breathingById } from './breathing'
import { guidedById } from './guided'
import { soundName } from './sounds'

export interface ExerciseInfo {
  title: string
  hint: string
  icon: IconName
  length?: string
  open: () => void
}

/** Name, Symbol und Startknopf für jede Übung, an einer Stelle. */
export function exerciseInfo(ref: ExerciseRef): ExerciseInfo {
  switch (ref.kind) {
    case 'breath': {
      const b = breathingById(ref.id)
      return { title: b.name, hint: b.hint, icon: 'practice', length: formatMinutes(totalSeconds(b)), open: () => openModal({ name: 'breath', id: b.id }) }
    }
    case 'audio': {
      const g = guidedById(ref.id)
      return { title: g.name, hint: g.hint, icon: 'headphones', length: formatMinutes(guidedSeconds(g)), open: () => openModal({ name: 'audio', id: g.id }) }
    }
    case 'meditation':
      return { title: 'Stille', hint: 'Meditieren mit Gong am Anfang und Ende', icon: 'timer', open: () => openModal({ name: 'meditation' }) }
    case 'grounding':
      return { title: '5-4-3-2-1', hint: 'Mit allen Sinnen zurück ins Jetzt', icon: 'hand', open: () => openModal({ name: 'grounding' }) }
    case 'thought':
      return { title: 'Gedanken-Check', hint: 'Einen schweren Gedanken in Ruhe prüfen', icon: 'thought', open: () => openModal({ name: 'compose', kind: 'thought' }) }
    case 'gratitude':
      return { title: 'Dankbarkeit', hint: 'Drei Dinge, die heute gut waren', icon: 'heart', open: () => openModal({ name: 'compose', kind: 'gratitude' }) }
    case 'sleep':
      return { title: 'Schlaf', hint: 'Klänge, Körperreise und Gedanken parken', icon: 'moon', open: () => push({ name: 'sleep' }) }
  }
}

export function sessionTitle(s: Session): string {
  switch (s.kind) {
    case 'breath':
      return breathingById(s.ref).name
    case 'audio':
      return guidedById(s.ref).name
    case 'sound':
      return soundName(s.ref as Parameters<typeof soundName>[0])
    case 'meditation':
      return 'Stille'
    case 'grounding':
      return '5-4-3-2-1'
  }
}
