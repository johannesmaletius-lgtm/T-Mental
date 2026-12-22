import { describe, expect, it } from 'vitest'
import { BREATHING, breathingById } from '../content/breathing'
import { phaseAt, totalSeconds } from './breathing'

const box = breathingById('box')

describe('phaseAt', () => {
  it('beginnt leer mit dem Einatmen', () => {
    expect(phaseAt(box, 0)).toMatchObject({ index: 0, round: 0, remaining: 4, fullness: 0, done: false })
  })
  it('wechselt genau auf der Sekunde', () => {
    expect(phaseAt(box, 3.99).index).toBe(0)
    expect(phaseAt(box, 4)).toMatchObject({ index: 1, fullness: 1, remaining: 4 })
    expect(phaseAt(box, 8).index).toBe(2)
    expect(phaseAt(box, 12)).toMatchObject({ index: 3, fullness: 0 })
    expect(phaseAt(box, 16)).toMatchObject({ index: 0, round: 1 })
  })
  it('teilt den Weg nach oben auf zwei Einatmungen auf', () => {
    const sigh = breathingById('sigh')
    expect(phaseAt(sigh, 2).fullness).toBeCloseTo(2 / 3)
    expect(phaseAt(sigh, 3).fullness).toBeCloseTo(1)
  })
  it('ist am Ende fertig und ausgeatmet', () => {
    for (const p of BREATHING) {
      const end = phaseAt(p, totalSeconds(p))
      expect(end.done).toBe(true)
      expect(end.fullness).toBeCloseTo(0)
      expect(end.round).toBe(p.rounds - 1)
      expect(phaseAt(p, totalSeconds(p) + 99).done).toBe(true)
    }
  })
  it('zeigt nie 0 Sekunden an', () => {
    for (let t = 0; t < 32; t += 0.1) expect(phaseAt(box, t).remaining).toBeGreaterThanOrEqual(1)
  })
})
