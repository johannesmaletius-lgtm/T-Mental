import type { NoiseKind } from '../audio/noise'

export const SOUNDS: { id: NoiseKind; name: string; hint: string }[] = [
  { id: 'rain', name: 'Regen', hint: 'Gleichmäßig, ganz nah' },
  { id: 'sea', name: 'Meer', hint: 'Langsame Wellen' },
  { id: 'wind', name: 'Wind', hint: 'Weit und weich' },
  { id: 'brown', name: 'Tiefes Rauschen', hint: 'Deckt Geräusche ab' },
]
export const soundName = (id: NoiseKind) => SOUNDS.find((s) => s.id === id)?.name ?? 'Klang'
/** Minuten, `null` = läuft weiter */
export const SOUND_TIMERS: (number | null)[] = [15, 30, 60, null]
