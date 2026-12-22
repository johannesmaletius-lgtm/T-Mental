import { expect, test } from 'vitest'
import { BREATHING } from '../content/breathing'
import { GUIDED } from '../content/guided'
import { SOUNDS } from '../content/sounds'
import { art, SCENES, sceneArt } from './scenes'

test('jede Seite hat ein Hintergrundbild', () => {
  expect(SCENES.filter((id) => !sceneArt(id).back)).toEqual([])
})

test('jede Übung und jeder Klang hat ein Motiv', () => {
  const cards = [...BREATHING, ...GUIDED, ...['silence', 'grounding', 'thought', 'gratitude', 'helps', 'sleep', 'park'].map((id) => ({ id }))].map((x) => `card-${x.id}`)
  const missing = [...cards, ...SOUNDS.map((x) => `sound-${x.id}`), 'orb'].filter((name) => !art(name))
  expect(missing).toEqual([])
})
