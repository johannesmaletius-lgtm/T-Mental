import { describe, expect, it } from 'vitest'
import type { Effect, Session } from '../data/types'
import { experience, refKey } from './effects'

let n = 0
const session = (ref: string, effect: Effect | null): Session => ({ id: `s${++n}`, kind: 'breath', ref, date: '2026-12-22', startedAt: n, seconds: 60, effect })

describe('experience', () => {
  it('merkt sich, was mehrmals leichter gemacht hat', () => {
    const { liked, heavy } = experience([session('calm', 'lighter'), session('calm', null), session('calm', 'lighter'), session('box', 'lighter')])
    expect([...liked]).toEqual(['breath:calm'])
    expect([...heavy]).toEqual([])
  })
  it('nimmt das letzte Mal ernst, wenn es schwerer wurde', () => {
    const { liked, heavy } = experience([session('calm', 'lighter'), session('calm', 'lighter'), session('calm', 'heavier')])
    expect([...liked]).toEqual([])
    expect([...heavy]).toEqual(['breath:calm'])
  })
  it('gibt einer Übung später wieder eine Chance', () => {
    expect(experience([session('box', 'heavier'), session('box', 'same')]).heavy.size).toBe(0)
  })
  it('zählt nach Zeit, nicht nach Reihenfolge der Liste', () => {
    const early = session('box', 'heavier')
    const late = session('box', 'lighter')
    expect(experience([late, early]).heavy.size).toBe(0)
  })
  it('kennt alte Einträge ohne Rückmeldung', () => {
    const { effect: _, ...old } = session('box', null)
    expect(experience([old as Session]).liked.size).toBe(0)
  })
})

describe('refKey', () => {
  it('passt zu dem, was beim Üben eingetragen wird', () => {
    expect(refKey({ kind: 'breath', id: 'box' })).toBe('breath:box')
    expect(refKey({ kind: 'meditation' })).toBe('meditation:silence')
    expect(refKey({ kind: 'grounding' })).toBe('grounding:54321')
    expect(refKey({ kind: 'thought' })).toBeNull()
  })
})
