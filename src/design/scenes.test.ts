import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { indexArt, SCENES, sceneArt } from './scenes'

test('fertige Bilder gewinnen gegen vorläufige, egal in welcher Reihenfolge', () => {
  const done: [string, string] = ['../../design/art/home.webp', 'fertig']
  const early: [string, string] = ['../../design/art/vorlaeufig/home.webp', 'vorläufig']
  expect(indexArt([done, early]).get('home')).toBe('fertig')
  expect(indexArt([early, done]).get('home')).toBe('fertig')
  expect(indexArt([early]).get('home')).toBe('vorläufig')
})

test('jede Seite hat ihr fertiges Bild', () => {
  for (const id of SCENES) {
    expect(existsSync(`design/art/${id}.webp`), id).toBe(true)
    expect(sceneArt(id).back, id).toContain(`/${id}.webp`)
  }
})
