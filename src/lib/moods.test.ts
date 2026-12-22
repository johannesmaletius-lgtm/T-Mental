import { describe, expect, it } from 'vitest'
import { addMoment, isDue } from './moods'

const at = (hour: number, minute = 0) => new Date(2026, 11, 22, hour, minute).getTime()

describe('addMoment', () => {
  it('merkt sich, wie sich der Tag verändert', () => {
    const morning = addMoment([], 2, at(9))
    expect(addMoment(morning, 4, at(18))).toEqual([{ at: at(9), level: 2 }, { at: at(18), level: 4 }])
  })
  it('hält kurzes Umentscheiden für eine Korrektur', () => {
    expect(addMoment([{ at: at(9), level: 2 }], 3, at(9, 5))).toEqual([{ at: at(9), level: 3 }])
  })
  it('merkt sich auch, wenn es gleich bleibt', () => {
    expect(addMoment([{ at: at(9), level: 3 }], 3, at(15))).toHaveLength(2)
  })
})

describe('isDue', () => {
  it('zeigt Geparktes erst zur gewählten Zeit', () => {
    expect(isDue('morning', 8)).toBe(true)
    expect(isDue('noon', 8)).toBe(false)
    expect(isDue('noon', 12)).toBe(true)
    expect(isDue('evening', 16)).toBe(false)
    expect(isDue('evening', 17)).toBe(true)
  })
  it('zeigt nach Mitternacht alles, der Tag endet erst um vier', () => {
    expect(isDue('evening', 1)).toBe(true)
    expect(isDue('noon', 3)).toBe(true)
  })
})
