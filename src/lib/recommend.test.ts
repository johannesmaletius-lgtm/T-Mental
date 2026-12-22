import { describe, expect, it } from 'vitest'
import { recommend } from './recommend'
import { day } from './testing'

const kind = (patch: Parameters<typeof day>[1], hour = 14) => recommend(day('2026-12-22', patch), hour).exercise

describe('recommend', () => {
  it('hat auch ohne Check-in einen Vorschlag', () => expect(recommend(undefined, 10).exercise).toEqual({ kind: 'breath', id: 'calm' }))
  it('stellt Angst über alles andere', () => expect(kind({ mood: 5, feelings: ['happy', 'anxious'] }, 23)).toEqual({ kind: 'grounding' }))
  it('schlägt bei Stress den Seufzer vor', () => expect(kind({ feelings: ['stressed'] })).toEqual({ kind: 'breath', id: 'sigh' }))
  it('schlägt nachts Schlaf vor', () => {
    expect(kind({ mood: 4 }, 23)).toEqual({ kind: 'sleep' })
    expect(kind({ mood: 4 }, 2)).toEqual({ kind: 'sleep' })
  })
  it('schlägt an guten Tagen Dankbarkeit vor', () => expect(kind({ mood: 5 })).toEqual({ kind: 'gratitude' }))
  it('schlägt an schlechten Tagen den Gedanken-Check vor', () => expect(kind({ mood: 1 })).toEqual({ kind: 'thought' }))
})
