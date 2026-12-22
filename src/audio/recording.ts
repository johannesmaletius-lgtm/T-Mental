import type { NoiseKind } from './noise'

/** Aufnahmen von ElevenLabs: src/content/audio/sounds/<klang>.mp3, vorbereitet mit scripts/sounds.mjs */
const files = import.meta.glob<string>('../content/audio/sounds/*.mp3', { eager: true, query: '?url', import: 'default' })
export const soundFile = (kind: NoiseKind): string | undefined => files[`../content/audio/sounds/${kind}.mp3`]

export const RECORDING_RATE = 32000
export const LOOP_SECONDS = 20
/**
 * Die Dateien wiederholen sich alle 20 Sekunden und sind vorn und hinten etwas länger.
 * So passt jeder Ausschnitt von genau 20 Sekunden nahtlos an sich selbst, egal wie viel
 * Stille MP3 und Browser am Anfang einfügen.
 */
export const LEAD_SECONDS = 0.5
const BLEND_SECONDS = 0.05

/** Schneidet die Schleife heraus, Kanäle abwechselnd. */
export function cutLoop(channels: Float32Array[], rate: number): Float32Array {
  const start = Math.round(LEAD_SECONDS * rate)
  const length = LOOP_SECONDS * rate
  const blend = Math.round(BLEND_SECONDS * rate)
  if (channels[0].length < start + length) throw new Error('Aufnahme ist zu kurz')
  const out = new Float32Array(length * channels.length)
  channels.forEach((samples, c) => {
    for (let i = 0; i < length; i++) {
      // MP3 ist nie ganz genau. Die letzten Millisekunden gleiten deshalb in das über, was vor dem Anfang liegt.
      const x = Math.max(0, (i - (length - blend) + 1) / blend)
      out[i * channels.length + c] = samples[start + i] * (1 - x) + (x && samples[start + i - length] * x)
    }
  })
  return out
}

export async function loadLoop(url: string): Promise<Float32Array> {
  const file = await (await fetch(url)).arrayBuffer()
  const audio = await new OfflineAudioContext(2, 1, RECORDING_RATE).decodeAudioData(file)
  const left = audio.getChannelData(0)
  return cutLoop([left, audio.numberOfChannels > 1 ? audio.getChannelData(1) : left], RECORDING_RATE)
}
