import { expect, test } from 'vitest'
import { BREATHING } from '../content/breathing'
import { GUIDED } from '../content/guided'
import { SOUNDS } from '../content/sounds'
import { art, SCENES, sceneArt, sceneFilm } from './scenes'

test('jede Seite hat ein Hintergrundbild', () => {
  expect(SCENES.filter((id) => !sceneArt(id).back)).toEqual([])
})

test('die vier Hauptseiten bewegen sich, Heute blüht nur einmal auf', () => {
  expect(SCENES.filter((id) => sceneFilm(id))).toEqual(['home', 'home-evening', 'journal', 'practice', 'history'])
  expect(SCENES.filter((id) => sceneFilm(id)?.loop)).toEqual(['journal', 'practice', 'history'])
  for (const id of ['home', 'home-evening'] as const) {
    expect(sceneFilm(id)).toEqual({ src: expect.stringContaining(`${id}-bloom.mp4`), poster: expect.stringContaining(`${id}-bloom-poster.webp`), loop: false })
  }
})

test('jede Übung und jeder Klang hat ein Motiv', () => {
  const cards = [...BREATHING, ...GUIDED, ...['silence', 'grounding', 'thought', 'gratitude', 'helps', 'sleep', 'park'].map((id) => ({ id }))].map((x) => `card-${x.id}`)
  const missing = [...cards, ...SOUNDS.map((x) => `sound-${x.id}`), 'orb'].filter((name) => !art(name))
  expect(missing).toEqual([])
})
