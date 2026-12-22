import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { indexArt, sceneArt } from './scenes'

test('fertige Bilder gewinnen gegen vorläufige, egal in welcher Reihenfolge', () => {
  const done: [string, string] = ['../../design/art/home.webp', 'fertig']
  const early: [string, string] = ['../../design/art/vorlaeufig/home.webp', 'vorläufig']
  expect(indexArt([done, early]).get('home')).toBe('fertig')
  expect(indexArt([early, done]).get('home')).toBe('fertig')
  expect(indexArt([early]).get('home')).toBe('vorläufig')
})

test('jeder bestellte Hintergrund ist in der App bekannt und hat bis dahin ein Ersatzbild', () => {
  const order = readFileSync('design/AUFTRAG-CHATGPT.md', 'utf8')
  const part = order.slice(order.indexOf('## A.'), order.indexOf('## B.'))
  const names = [...part.matchAll(/^\| `([\w-]+)` \|/gm)].map((m) => m[1])
  expect(names).toHaveLength(21)
  for (const name of names) expect(sceneArt(name as Parameters<typeof sceneArt>[0]).back, name).toBeTruthy()
})
