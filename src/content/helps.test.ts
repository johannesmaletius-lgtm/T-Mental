import { expect, it } from 'vitest'
import { helpsFor } from './helps'

it('zeigt höchstens drei und wechselt von Tag zu Tag', () => {
  const list = ['a', 'b', 'c', 'd', 'e']
  const today = helpsFor('2026-12-22', list)
  expect(new Set(today).size).toBe(3)
  expect(helpsFor('2026-12-22', list)).toEqual(today)
  expect(helpsFor('2026-12-23', list)).not.toEqual(today)
})
it('kommt mit kurzen und leeren Listen zurecht', () => {
  expect(helpsFor('2026-12-22', [])).toEqual([])
  expect(helpsFor('2026-12-22', ['a'])).toEqual(['a'])
})
