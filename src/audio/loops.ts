import { renderNoise, type NoiseKind } from './noise'

export const LOOP_SECONDS = 20
/** So viel Schleife steht vor dem Anfang und nach dem Ende noch einmal, siehe scripts/sounds.mjs */
export const MARGIN = 0.25
const RATE = 32000

export interface Loop {
  channels: Float32Array[]
  rate: number
}

const files = import.meta.glob<string>('../content/audio/sounds/*.mp3', { eager: true, query: '?url', import: 'default' })
export const loopFile = (kind: NoiseKind) => files[`../content/audio/sounds/${kind}.mp3`]

/** MP3 hat an den Rändern immer etwas Stille. Genau eine Runde aus der Mitte schließt trotzdem nahtlos. */
export function cutLoop(decoded: Float32Array[], rate: number): Float32Array[] {
  const from = Math.round(MARGIN * rate)
  const to = from + LOOP_SECONDS * rate
  if (decoded.some((c) => c.length < to)) throw new Error('Aufnahme ist zu kurz')
  return decoded.map((c) => c.slice(from, to))
}

/** Lässt sich die Aufnahme nicht laden, rauscht das Gerät selbst. */
export async function loadLoop(kind: NoiseKind): Promise<Loop> {
  try {
    const data = await (await fetch(loopFile(kind))).arrayBuffer()
    const decoded = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(data)
    return { channels: cutLoop([decoded.getChannelData(0), decoded.getChannelData(1)], RATE), rate: RATE }
  } catch {
    return { channels: [renderNoise(kind, LOOP_SECONDS, 24000)], rate: 24000 }
  }
}
