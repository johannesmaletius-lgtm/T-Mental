import type { BreathPattern } from '../lib/breathing'

export const BREATHING: BreathPattern[] = [
  {
    id: 'calm',
    name: 'Ruhig werden',
    hint: 'Länger aus als ein. Geht immer.',
    rounds: 12,
    phases: [
      { type: 'in', seconds: 4, label: 'Einatmen' },
      { type: 'out', seconds: 6, label: 'Ausatmen' },
    ],
  },
  {
    id: 'box',
    name: 'Box-Atmung',
    hint: 'Vier gleiche Seiten. Gut vor etwas Wichtigem.',
    rounds: 8,
    phases: [
      { type: 'in', seconds: 4, label: 'Einatmen' },
      { type: 'hold', seconds: 4, label: 'Halten' },
      { type: 'out', seconds: 4, label: 'Ausatmen' },
      { type: 'rest', seconds: 4, label: 'Halten' },
    ],
  },
  {
    id: 'sigh',
    name: 'Tiefer Seufzer',
    hint: 'Zweimal ein, lang aus. Schnell bei Stress.',
    rounds: 8,
    phases: [
      { type: 'in', seconds: 2, label: 'Einatmen' },
      { type: 'in', seconds: 1, label: 'Noch etwas' },
      { type: 'out', seconds: 6, label: 'Lang ausatmen' },
    ],
  },
  {
    id: '478',
    name: '4-7-8',
    hint: 'Langsam und tief. Zum Einschlafen.',
    rounds: 6,
    phases: [
      { type: 'in', seconds: 4, label: 'Einatmen' },
      { type: 'hold', seconds: 7, label: 'Halten' },
      { type: 'out', seconds: 8, label: 'Ausatmen' },
    ],
  },
]
export const breathingById = (id: string) => BREATHING.find((p) => p.id === id) ?? BREATHING[0]
