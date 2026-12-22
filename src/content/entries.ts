import type { Confidence, EntryKind } from '../data/types'
import type { IconName } from '../design/icons'

export const ENTRY_KINDS: Record<EntryKind, { title: string; hint: string; icon: IconName }> = {
  free: { title: 'Frei schreiben', hint: 'Mit oder ohne Frage', icon: 'edit' },
  learning: { title: 'Gelernt', hint: 'Thema, Erkenntnis, offene Frage', icon: 'learn' },
  gratitude: { title: 'Dankbarkeit', hint: 'Drei Dinge von heute', icon: 'heart' },
  thought: { title: 'Gedanken-Check', hint: 'Einen schweren Gedanken prüfen', icon: 'thought' },
  parked: { title: 'Gedanke geparkt', hint: 'Aus dem Kopf, für morgen', icon: 'moon' },
}

export const CONFIDENCE: { value: Confidence; label: string }[] = [
  { value: 1, label: 'Unklar' },
  { value: 2, label: 'Geht so' },
  { value: 3, label: 'Sitzt' },
]
