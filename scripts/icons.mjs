// Erzeugt die App-Symbole aus public/icons/icon.svg:  node scripts/icons.mjs
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const svg = readFileSync('public/icons/icon.svg', 'utf8')
const browser = await chromium.launch()
for (const [name, size] of [['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`)
  await page.screenshot({ path: `public/icons/${name}.png` })
  await page.close()
}
await browser.close()
