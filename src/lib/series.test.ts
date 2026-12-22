import { describe, expect, it } from 'vitest'
import { moodSeries, rangeStart } from './series'
import { day } from './testing'

const today = '2026-12-22'
const days = [day('2026-12-22', { mood: 4 }), day('2026-12-21', { mood: 2 }), day('2026-12-20', { story: 'ohne Stimmung' }), day('2026-11-30', { mood: 5 })]

describe('moodSeries', () => {
  it('zeigt vier Wochen bis heute, Lücken bleiben Lücken', () => {
    const s = moodSeries(days, 'month', today)
    expect(s).toHaveLength(28)
    expect(s.slice(-3).map((p) => p.value)).toEqual([null, 2, 4])
    expect(s.at(-1)!.key).toBe(today)
  })
  it('fasst Wochen und Monate zusammen', () => {
    expect(moodSeries(days, 'quarter', today).at(-1)).toMatchObject({ key: '2026-12-21', value: 3 })
    const year = moodSeries(days, 'year', today)
    expect(year.slice(-2)).toMatchObject([{ key: '2026-11', value: 5 }, { key: '2026-12', value: 3 }])
    expect(year[0].key).toBe('2026-01')
  })
  it('kennt den Beginn des Zeitraums', () => {
    expect(rangeStart('month', today)).toBe('2026-11-25')
    expect(rangeStart('year', today)).toBe('2026-01-01')
  })
})
