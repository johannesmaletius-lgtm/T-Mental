interface WavOptions {
  /** Bei 2 liegen linker und rechter Kanal abwechselnd in `samples`. */
  channels?: number
  /** So oft kommt dieselbe Aufnahme hintereinander, ohne mehr Speicher zu brauchen. */
  repeat?: number
}

/** 16 Bit: erst der Kopf, dann `repeat`-mal dieselben Daten. */
export function wavParts(samples: Float32Array, rate: number, { channels = 1, repeat = 1 }: WavOptions = {}): ArrayBuffer[] {
  const bytes = samples.length * 2 * repeat
  const head = new DataView(new ArrayBuffer(44))
  const text = (offset: number, s: string) => [...s].forEach((c, i) => head.setUint8(offset + i, c.charCodeAt(0)))
  text(0, 'RIFF')
  head.setUint32(4, 36 + bytes, true)
  text(8, 'WAVEfmt ')
  head.setUint32(16, 16, true)
  head.setUint16(20, 1, true)
  head.setUint16(22, channels, true)
  head.setUint32(24, rate, true)
  head.setUint32(28, rate * 2 * channels, true)
  head.setUint16(32, 2 * channels, true)
  head.setUint16(34, 16, true)
  text(36, 'data')
  head.setUint32(40, bytes, true)

  const data = new DataView(new ArrayBuffer(samples.length * 2))
  for (let i = 0; i < samples.length; i++) data.setInt16(i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true)
  return [head.buffer, ...Array<ArrayBuffer>(repeat).fill(data.buffer)]
}

export const wavUrl = (samples: Float32Array, rate: number, options?: WavOptions) =>
  URL.createObjectURL(new Blob(wavParts(samples, rate, options), { type: 'audio/wav' }))
