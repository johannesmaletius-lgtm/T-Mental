// Fotografiert alle Bildschirme mit Beispieldaten nach design/stand/ (als Vorlage fürs Design):
//   npm run build:preview && node scripts/screens.mjs
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
const { chromium } = createRequire(import.meta.url)('playwright')

const OUT = 'design/stand'
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const html = readFileSync('dist-preview/index.html')
const server = createServer((_, res) => res.setHeader('content-type', 'text/html').end(html)).listen(0)
const url = `http://localhost:${server.address().port}/`
const browser = await chromium.launch()

const at = {
  tab: (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click(),
  tap: (page, name) => page.getByRole('button', { name }).first().click(),
}
const compose = (kind) => async (page) => {
  await at.tab(page, 'Tagebuch')
  await at.tap(page, 'Neuer Eintrag')
  await page.waitForTimeout(700)
  await at.tap(page, kind)
}
const practice = (name) => async (page) => {
  await at.tab(page, 'Üben')
  await at.tap(page, name)
}
const steps = (n) => async (page) => {
  await at.tap(page, /Wie war dein Tag|Dein Tag/)
  for (let i = 0; i < n; i++) {
    await page.waitForTimeout(700)
    await page.locator('[data-modal]').getByRole('button', { name: /Weiter|Überspringen|abschließen/ }).last().click()
  }
}
const senses = async (page) => {
  await practice(/^5-4-3-2-1/)(page)
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(700)
    await page.locator('[data-modal]').getByRole('button', { name: /Überspringen|Fertig/ }).last().click()
  }
  await page.waitForTimeout(700)
}
const scroll = (by) => (page) => page.locator('main').last().evaluate((m, y) => m.parentElement.scrollTo(0, y), by)

const SCREENS = {
  '01-start': { fresh: true },
  '02-start-privat': { fresh: true, go: (p) => at.tap(p, 'Weiter') },
  '03-start-name': { fresh: true, go: async (p) => { await at.tap(p, 'Weiter'); await p.waitForTimeout(500); await at.tap(p, 'Weiter') } },
  '04-heute': {},
  '05-heute-unten': { go: scroll(420) },
  '06-stimmung': { go: async (p) => { await p.getByRole('radio', { name: 'Gut', exact: true }).click(); await p.waitForTimeout(500); await at.tap(p, /Magst du mehr/) } },
  '07-tag-abschliessen': { go: steps(0) },
  '08-tag-abschliessen-text': { go: steps(1) },
  '30-geschafft': { go: steps(5) },
  '09-tagebuch': { go: (p) => at.tab(p, 'Tagebuch') },
  '10-neuer-eintrag': { go: async (p) => { await at.tab(p, 'Tagebuch'); await at.tap(p, 'Neuer Eintrag') } },
  '11-frei-schreiben': { go: compose(/Frei schreiben/) },
  '12-gelernt': { go: compose(/^Gelernt/) },
  '13-dankbarkeit': { go: compose(/^Dankbarkeit/) },
  '14-gedanken-check': { go: compose(/^Gedanken-Check/) },
  '15-ueben': { go: (p) => at.tab(p, 'Üben') },
  '16-ueben-unten': { go: async (p) => { await at.tab(p, 'Üben'); await p.waitForTimeout(400); await p.getByRole('heading', { name: 'Zur Ruhe kommen' }).scrollIntoViewIfNeeded() } },
  '17-atmen': { go: practice(/^Box-Atmung/) },
  '18-ruhe': { go: (p) => at.tab(p, 'Ruhe'), wait: 3600 },
  '19-zuhoeren': { go: practice(/^Kurz ankommen/) },
  '20-stille': { go: practice(/^Stille/) },
  '21-sinne': { go: practice(/^5-4-3-2-1/) },
  '22-schlaf': { go: practice(/^Schlaf/) },
  '23-schlaf-unten': { go: async (p) => { await practice(/^Schlaf/)(p); await p.waitForTimeout(700); await p.getByText('letzte 7 Nächte').scrollIntoViewIfNeeded() } },
  '24-schlaf-eintragen': { go: async (p) => { await practice(/^Schlaf/)(p); await p.waitForTimeout(700); await at.tap(p, /Letzte Nacht/) } },
  '25-verlauf': { go: (p) => at.tab(p, 'Verlauf') },
  '26-verlauf-unten': { go: async (p) => { await at.tab(p, 'Verlauf'); await p.waitForTimeout(400); await p.getByRole('heading', { name: 'Was auffällt' }).scrollIntoViewIfNeeded() } },
  '27-tag': { go: async (p) => { await at.tab(p, 'Verlauf'); await p.waitForTimeout(400); await p.getByRole('button', { name: /21\. Dezember/ }).last().click() } },
  '28-einstellungen': { go: (p) => at.tap(p, 'Einstellungen') },
  '31-was-mir-guttut': { go: async (p) => { await at.tab(p, 'Üben'); await at.tap(p, /^Was mir guttut/) } },
  '32-schwerer-tag': { go: async (p) => { await p.getByRole('radio', { name: 'Naja', exact: true }).click(); await p.waitForTimeout(600); await scroll(300)(p) } },
  '33-nach-der-uebung': { go: senses },
  '34-wenn-es-schwerer-wird': { go: async (p) => { await senses(p); await p.getByRole('radio', { name: 'Schwerer' }).click() } },
  '35-gedanken-parken': { go: async (p) => { await practice(/^Schlaf/)(p); await p.waitForTimeout(700); await at.tap(p, /^Gedanken parken/) } },
  '36-gut-zu-wissen': { go: async (p) => { await at.tap(p, 'Einstellungen'); await p.waitForTimeout(600); await at.tap(p, /^Gut zu wissen/) } },
  '29-loeschen': { go: async (p) => { await at.tap(p, 'Einstellungen'); await p.waitForTimeout(600); await at.tap(p, 'Alles löschen') } },
}

async function shoot([name, { fresh, go, wait = 900 }]) {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE', timezoneId: 'Europe/Berlin' })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  await page.clock.install({ time: new Date('2026-12-22T18:30:00') })
  await page.goto(url + (fresh ? '#start' : ''))
  await page.waitForTimeout(700)
  try {
    await go?.(page)
  } catch (e) {
    console.log(`✗ ${name}: ${e.message.split('\n')[0]}`)
    process.exitCode = 1
  }
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 78 })
  await context.close()
}
const queue = Object.entries(SCREENS)
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await shoot(queue.shift()) }))
await browser.close()
server.close()
