/** 16 Bit, ein Array je Kanal. `rounds` hängt dieselbe Aufnahme mehrmals aneinander. */
export function encodeWav(channels: Float32Array[], rate: number, rounds = 1): ArrayBuffer {
  const frames = channels[0].length
  const frameBytes = channels.length * 2
  const bytes = frames * frameBytes
  const buffer = new ArrayBuffer(44 + bytes * rounds)
  const view = new DataView(buffer)
  const text = (offset: number, s: string) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)))
  text(0, 'RIFF')
  view.setUint32(4, 36 + bytes * rounds, true)
  text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels.length, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * frameBytes, true)
  view.setUint16(32, frameBytes, true)
  view.setUint16(34, 16, true)
  text(36, 'data')
  view.setUint32(40, bytes * rounds, true)
  channels.forEach((samples, c) => {
    for (let i = 0; i < frames; i++) {
      view.setInt16(44 + i * frameBytes + c * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true)
    }
  })
  const all = new Uint8Array(buffer)
  for (let r = 1; r < rounds; r++) all.copyWithin(44 + r * bytes, 44, 44 + bytes)
  return buffer
}

export const wavUrl = (channels: Float32Array[], rate: number, rounds = 1) =>
  URL.createObjectURL(new Blob([encodeWav(channels, rate, rounds)], { type: 'audio/wav' }))
