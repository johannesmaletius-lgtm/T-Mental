import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GUIDED, VOICES, type GuidedSession } from '../content/guided'
import { GuidedPlayer, guidedSeconds, type Speaker } from './guided'
import { SOUNDS } from '../content/sounds'
import { cutLoop, LOOP_SECONDS, loopFile, MARGIN } from './loops'
import { fadeOut, renderNoise, type NoiseKind } from './noise'
import { recordingFor } from './voice'
import { encodeWav } from './wav'

const RATE = 8000

describe('encodeWav', () => {
  it('schreibt einen gültigen Kopf und begrenzt Spitzen', () => {
    const view = new DataView(encodeWav([new Float32Array([0, 1, -1, 5])], 24000))
    const text = (o: number) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(o + i)))
    expect([text(0), text(8), text(36)]).toEqual(['RIFF', 'WAVE', 'data'])
    expect(view.getUint32(24, true)).toBe(24000)
    expect(view.getUint32(40, true)).toBe(8)
    expect([44, 46, 48, 50].map((o) => view.getInt16(o, true))).toEqual([0, 32767, -32767, 32767])
  })
  it('verschränkt links und rechts', () => {
    const view = new DataView(encodeWav([new Float32Array([1, 1]), new Float32Array([0, -1])], 32000))
    expect([view.getUint16(22, true), view.getUint32(28, true), view.getUint16(32, true), view.getUint32(40, true)]).toEqual([2, 128000, 4, 8])
    expect([44, 46, 48, 50].map((o) => view.getInt16(o, true))).toEqual([32767, 0, 32767, -32767])
  })
})

describe('renderNoise', () => {
  it.each<NoiseKind>(['rain', 'sea', 'wind', 'brown'])('%s: hörbar, nicht übersteuert, nahtlos', (kind) => {
    const s = renderNoise(kind, 6, RATE)
    expect(s).toHaveLength(6 * RATE)
    expect(s.every(Number.isFinite)).toBe(true)
    expect(Math.max(...s)).toBeLessThanOrEqual(0.61)
    const steps = [...s].slice(1).map((v, i) => Math.abs(v - s[i]))
    expect(Math.abs(s[0] - s.at(-1)!)).toBeLessThanOrEqual(Math.max(...steps))
    const loud = Math.sqrt(s.reduce((a, v) => a + v * v, 0) / s.length)
    expect(loud).toBeGreaterThan(0.05)
  })
  it('blendet bis zur Stille aus', () => {
    const f = fadeOut(new Float32Array(100).fill(1), 1, 50)
    expect(f).toHaveLength(50)
    expect(f[0]).toBe(1)
    expect(f.at(-1)).toBe(0)
  })
  it('blendet dort aus, wo der Klang gerade ist, auch über die Naht', () => {
    const f = fadeOut(new Float32Array([1, 2, 3, 4]), 3, 1, 7)
    expect([...f]).toEqual([4, 0.25, 0])
  })
})

describe('Klangschleifen', () => {
  it('für jeden Klang gibt es eine Aufnahme', () => {
    for (const { id } of SOUNDS) expect(loopFile(id)).toContain(`sounds/${id}.mp3`)
  })
  // MP3-Dekoder stellen je nach Browser unterschiedlich viel Stille voran.
  it.each([0, 0.05, 0.2])('schließt nahtlos, auch wenn der Dekoder %s s verschiebt', (delay) => {
    const at = (i: number) => Math.sin((2 * Math.PI * 3 * i) / (LOOP_SECONDS * RATE))
    const decoded = new Float32Array((LOOP_SECONDS + 2 * MARGIN) * RATE)
    for (let i = delay * RATE; i < decoded.length; i++) decoded[i] = at(i - delay * RATE)
    const [loop] = cutLoop([decoded], RATE)
    expect(loop).toHaveLength(LOOP_SECONDS * RATE)
    const step = loop.reduce((max, v, i) => (i ? Math.max(max, Math.abs(v - loop[i - 1])) : max), 0)
    expect(Math.abs(loop[0] - loop.at(-1)!)).toBeLessThanOrEqual(step * 1.01)
  })
  it('meldet eine zu kurze Aufnahme', () => {
    expect(() => cutLoop([new Float32Array(RATE)], RATE)).toThrow()
  })
})

describe('GuidedPlayer', () => {
  const session: GuidedSession = { id: 't', name: 'T', hint: '', place: 'day', segments: [['eins', 2], ['zwei', 2], ['drei', 0]] }
  const instant: Speaker = (_t, _i, done) => {
    const t = setTimeout(done, 1000)
    return () => clearTimeout(t)
  }
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('spricht, wartet und geht weiter bis zum Ende', () => {
    const p = new GuidedPlayer(session, instant)
    p.play()
    vi.advanceTimersByTime(2999)
    expect(p.snapshot()).toEqual({ index: 0, status: 'playing' })
    vi.advanceTimersByTime(1)
    expect(p.snapshot().index).toBe(1)
    vi.advanceTimersByTime(5000)
    expect(p.snapshot()).toEqual({ index: 2, status: 'done' })
  })
  it('läuft weiter, wenn die Stimme hängt', () => {
    const p = new GuidedPlayer(session, () => () => {})
    p.play()
    vi.advanceTimersByTime(60_000)
    expect(p.snapshot().status).toBe('done')
  })
  it('verkraftet eine Stimme, die sofort fertig ist', () => {
    const p = new GuidedPlayer(session, (_t, _i, done) => (done(), () => {}))
    p.play()
    vi.advanceTimersByTime(2000)
    expect(p.snapshot().index).toBe(1)
  })
  it('hält bei Pause an und wiederholt dann den Abschnitt', () => {
    const p = new GuidedPlayer(session, instant)
    p.play()
    vi.advanceTimersByTime(3500)
    p.pause()
    vi.advanceTimersByTime(60_000)
    expect(p.snapshot()).toEqual({ index: 1, status: 'paused' })
    p.play()
    vi.advanceTimersByTime(3000)
    expect(p.snapshot().index).toBe(2)
  })
  it('springt nur innerhalb der Grenzen und läuft nach Stopp nicht weiter', () => {
    const p = new GuidedPlayer(session, instant)
    p.play()
    p.skip(-5)
    expect(p.snapshot().index).toBe(0)
    p.skip(99)
    expect(p.snapshot().index).toBe(2)
    p.stop()
    vi.advanceTimersByTime(60_000)
    expect(p.snapshot()).toEqual({ index: 0, status: 'idle' })
  })
})

describe('Inhalte', () => {
  it('alle Audios dauern zwischen 1 und 15 Minuten', () => {
    for (const g of GUIDED) {
      expect(guidedSeconds(g)).toBeGreaterThan(60)
      expect(guidedSeconds(g)).toBeLessThan(900)
    }
  })
  it('Aufnahmen sind vollständig, sonst wechselt mittendrin die Stimme', () => {
    const count: Record<string, number> = {}
    for (const path of Object.keys(import.meta.glob('../content/audio/*/*/*.mp3', { query: '?url' }))) {
      const key = path.split('/').slice(-3, -1).join('/')
      count[key] = (count[key] ?? 0) + 1
    }
    expect(count).toEqual(Object.fromEntries(VOICES.flatMap((v) => GUIDED.map((g) => [`${v.id}/${g.id}`, g.segments.length]))))
  })
  it('jede Stimme spielt ihre eigene Aufnahme', () => {
    expect(recordingFor('otto', 'arrive', 0)).toContain('otto/arrive/01.mp3')
    expect(recordingFor('lana', 'arrive', 0)).toContain('lana/arrive/01.mp3')
  })
})
