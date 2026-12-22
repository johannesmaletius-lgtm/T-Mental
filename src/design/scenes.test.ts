import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { art, SCENES } from './scenes'

test('jede Seite hat ihren Hintergrund', () => {
  for (const id of SCENES) expect(art(id), id).toBeTruthy()
})

test('jedes bestellte Kartenmotiv ist da', () => {
  const order = readFileSync('design/AUFTRAG-CHATGPT.md', 'utf8')
  const names = order.match(/(?<=^\| `)(card|sound)-[\w]+/gm) ?? []
  expect(names).toHaveLength(19)
  for (const name of names) expect(art(name), name).toBeTruthy()
})
