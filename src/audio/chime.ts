import { getSettings } from '../data/settings'
import { wavUrl } from './wav'

export type ChimeKind = 'bell' | 'in' | 'out'

const RATE = 24000
const TONES: Record<ChimeKind, { seconds: number; partials: [frequency: number, level: number, decay: number][] }> = {
  bell: { seconds: 5, partials: [[264, 0.5, 1.1], [528, 0.22, 1.6], [717, 0.12, 2.4], [1056, 0.05, 3.5]] },
  in: { seconds: 0.9, partials: [[396, 0.16, 5]] },
  out: { seconds: 0.9, partials: [[297, 0.16, 5]] },
}

export function renderChime(kind: ChimeKind): Float32Array {
  const { seconds, partials } = TONES[kind]
  const out = new Float32Array(Math.round(seconds * RATE))
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE
    const edge = Math.min(1, t / 0.02) * Math.min(1, (seconds - t) / 0.1)
    for (const [f, level, decay] of partials) out[i] += Math.sin(2 * Math.PI * f * t) * level * Math.exp(-decay * t) * edge
  }
  return out
}

// Ein einziges Audio-Element: Das iPhone gibt es nach dem ersten Tippen frei,
// danach darf es auch ohne Berührung spielen (z. B. der Gong am Ende).
let element: HTMLAudioElement | null = null
const urls = new Map<string, string>()
const cached = (key: string, make: () => Float32Array) => {
  if (!urls.has(key)) urls.set(key, wavUrl([make()], RATE))
  return urls.get(key)!
}

function play(url: string) {
  element ??= new Audio()
  element.src = url
  element.play().catch(() => {})
}

/** Beim Tippen auf „Start“ aufrufen. */
export function primeChimes() {
  if (getSettings().chimes) play(cached('silence', () => new Float32Array(RATE / 20)))
}
export function chime(kind: ChimeKind) {
  if (getSettings().chimes) play(cached(kind, () => renderChime(kind)))
}
export function stopChime() {
  element?.pause()
}
