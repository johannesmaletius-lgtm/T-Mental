import { describe, expect, it } from 'vitest'
import type { Level } from '../data/types'
import { findPatterns, summarize } from './insights'
import { day } from './testing'

const days = (from: number, moods: Level[], influences: string[]) =>
  moods.map((mood, i) => day(`2026-12-${String(from + i).padStart(2, '0')}`, { mood, influences }))

describe('findPatterns', () => {
  it('findet einen klaren Zusammenhang', () => {
    const found = findPatterns([...days(1, [5, 4, 5], ['sport']), ...days(10, [2, 3, 2], ['work'])])
    expect(found.find((p) => p.id === 'sport')).toMatchObject({
      direction: 'better',
      text: 'An Tagen mit Sport war deine Stimmung im Schnitt besser.',
      withDays: 3,
      withoutDays: 3,
    })
    expect(found.find((p) => p.id === 'work')?.direction).toBe('worse')
  })
  it('nennt zuerst, was guttut, und höchstens zwei Belastungen', () => {
    const good = days(1, [4, 4, 4], ['sport'])
    const bad = days(10, [1, 1, 1], ['work', 'money', 'screen'])
    const found = findPatterns([...good, ...bad])
    expect(found[0]).toMatchObject({ id: 'sport', direction: 'better' })
    expect(found.filter((p) => p.direction === 'worse')).toHaveLength(2)
    expect(found[1].text).toContain('gedrückter')
  })
  it('schweigt bei zu wenigen Tagen', () => {
    expect(findPatterns([...days(1, [5, 5], ['sport']), ...days(10, [1, 1, 1], ['work'])])).toEqual([])
  })
  it('schweigt bei kleinem Unterschied', () => {
    expect(findPatterns([...days(1, [3, 3, 4], ['sport']), ...days(10, [3, 3, 3], ['work'])])).toEqual([])
  })
  it('zählt Tage ohne Angaben nicht als „ohne Sport“', () => {
    expect(findPatterns([...days(1, [5, 5, 5], ['sport']), ...days(10, [1, 1, 1], [])])).toEqual([])
  })
  it('vergleicht Schlaf und Übungen', () => {
    const slept = [5, 5, 4].map((m, i) => day(`2026-12-0${i + 1}`, { mood: m as Level, sleepHours: 8 }))
    const tired = [2, 2, 2].map((m, i) => day(`2026-12-1${i}`, { mood: m as Level, sleepHours: 5 }))
    expect(findPatterns([...slept, ...tired], new Set(slept.map((d) => d.date))).map((p) => p.id).sort()).toEqual(['practice', 'sleep'])
  })
})

describe('summarize', () => {
  it('kommt mit leeren Daten zurecht', () => {
    expect(summarize([])).toEqual({ moodDays: 0, goodDays: 0, closedDays: 0, sleepAverage: null })
  })
  it('zählt Tage ohne Stimmung nicht mit', () => {
    expect(summarize([day('2026-12-01', { mood: 4, sleepHours: 7 }), day('2026-12-02', { closedAt: 1 })])).toEqual({
      moodDays: 1, goodDays: 1, closedDays: 1, sleepAverage: 7,
    })
  })
})
