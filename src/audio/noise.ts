export type NoiseKind = 'rain' | 'sea' | 'wind' | 'brown'

/** Gleicher Zufall bei gleichem Startwert, damit Klang und Tests stabil sind. */
function random(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const lowpass = (cutoff: number, rate: number) => {
  const k = 1 - Math.exp((-2 * Math.PI * cutoff) / rate)
  let y = 0
  return (x: number) => (y += k * (x - y))
}

/** Liefert pro Sample einen Wert. `turn` läuft über die ganze Schleife einmal von 0 bis 1. */
function voice(kind: NoiseKind, rate: number): (turn: number) => number {
  const rnd = random({ rain: 1, sea: 2, wind: 3, brown: 4 }[kind])
  const white = () => rnd() * 2 - 1
  const wave = (turn: number, cycles: number, shift = 0) => 0.5 + 0.5 * Math.sin(2 * Math.PI * (turn * cycles + shift))

  if (kind === 'brown') {
    const a = lowpass(180, rate)
    const b = lowpass(500, rate)
    return () => b(a(white()))
  }
  if (kind === 'wind') {
    const low = lowpass(420, rate)
    const lower = lowpass(120, rate)
    return (t) => {
      const x = low(white())
      return (x - lower(x)) * (0.35 + 0.4 * wave(t, 3) + 0.25 * wave(t, 7, 0.3))
    }
  }
  if (kind === 'sea') {
    const body = lowpass(500, rate)
    const foam = lowpass(3500, rate)
    return (t) => {
      const w = white()
      const swell = wave(t, 6) ** 2
      return body(w) * (0.45 + 0.9 * swell) + foam(w) * 0.12 * swell ** 2
    }
  }
  const soft = lowpass(5200, rate)
  const rumble = lowpass(300, rate)
  const drop = lowpass(1800, rate)
  let energy = 0
  return (t) => {
    if (rnd() < 60 / rate) energy = 0.4 + rnd() * 0.6
    energy *= 1 - 260 / rate
    const w = white()
    return soft(w) * (0.32 + 0.06 * wave(t, 2)) + rumble(w) * 0.6 + drop(w * energy) * 1.1
  }
}

/** Rauschen, das sich ohne hörbaren Übergang wiederholen lässt. */
export function renderNoise(kind: NoiseKind, seconds: number, rate: number): Float32Array {
  const length = Math.round(seconds * rate)
  const overlap = Math.min(Math.round(1.5 * rate), length >> 1)
  const next = voice(kind, rate)
  const raw = new Float32Array(length + overlap)
  for (let i = 0; i < rate / 4; i++) next(0)
  for (let i = 0; i < raw.length; i++) raw[i] = next((i % length) / length)

  // Der Überhang nach dem Ende wird in den Anfang geblendet.
  const out = raw.slice(0, length)
  for (let i = 0; i < overlap; i++) {
    const x = (i / overlap) * (Math.PI / 2)
    out[i] = raw[i] * Math.sin(x) + raw[length + i] * Math.cos(x)
  }
  let peak = 0
  for (const v of out) peak = Math.max(peak, Math.abs(v))
  const gain = 0.6 / (peak || 1)
  for (let i = 0; i < length; i++) out[i] *= gain
  return out
}

/** Die Schleife ab der Stelle `from`, bis auf Stille ausgeblendet. */
export function fadeOut(samples: Float32Array, seconds: number, rate: number, from = 0): Float32Array {
  const out = new Float32Array(Math.min(samples.length, Math.round(seconds * rate)))
  for (let i = 0; i < out.length; i++) out[i] = samples[(from + i) % samples.length] * (1 - i / (out.length - 1)) ** 2
  return out
}
