// Spielt die wichtigsten Wege im Browser durch, mit iPhone-Maßen und echten Wischgesten.
//   npm run build && npm run e2e            Bilder landen in test-results/
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const { chromium, devices } = createRequire(import.meta.url)('playwright')

const PORT = 4179
const URL = `http://localhost:${PORT}/`
const OUT = 'test-results'
mkdirSync(OUT, { recursive: true })
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true })
const stop = () => { try { process.kill(-server.pid) } catch {} }
process.on('exit', stop)
for (let i = 0; i < 50; i++) {
  try { await fetch(URL); break } catch { await new Promise((r) => setTimeout(r, 200)) }
}

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
const only = process.argv[2]

/** Jeder Weg bekommt ein eigenes Gerät. `run` sammelt Fehler und das Fenster dazu. */
const opener = (run) => async function open({ at = '2026-12-22T18:30:00', onboard = true, device = 'iPhone 13', ua, homescreen } = {}) {
  const { defaultBrowserType: _, ...phone } = devices[device]
  if (homescreen) {
    // Wie iOS 26 auf dem Homescreen: Das Fenster ist um die Statusleiste kürzer als der Bildschirm.
    ua = phone.userAgent
    Object.assign(phone, { viewport: { width: homescreen.width, height: homescreen.window }, screen: { width: homescreen.width, height: homescreen.height } })
  }
  const context = await browser.newContext({ ...phone, ...(ua === undefined ? { userAgent: undefined } : { userAgent: ua }), deviceScaleFactor: 1, locale: 'de-DE', timezoneId: 'Europe/Berlin', acceptDownloads: true })
  const page = await context.newPage()
  const { problems } = run
  Object.assign(run, { context, page })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => problems.push(`Fehler: ${e.message}`))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`Konsole: ${m.text()}`))
  page.on('request', (r) => { if (!r.url().startsWith(URL) && !/^(blob|data):/.test(r.url())) problems.push(`Anfrage nach außen: ${r.url()}`) })
  await page.clock.install({ time: new Date(at) })
  await page.clock.resume()
  const cdp = await context.newCDPSession(page)
  if (homescreen) {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: homescreen.top, bottom: homescreen.bottom } })
  }
  await page.goto(URL)
  if (onboard) {
    for (const label of ['Weiter', 'Weiter']) { await page.getByRole('button', { name: label, exact: true }).click(); await page.waitForTimeout(450) }
    await page.getByLabel('Dein Name').fill('Jo')
    await page.getByRole('button', { name: 'Los geht’s' }).click()
    await page.getByRole('heading', { name: 'Wie geht’s dir heute?' }).waitFor()
  }
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const swipe = async (from, to, { steps = 12, pause = 12, release = true } = {}) => {
    await touch('touchStart', ...from)
    for (let i = 1; i <= steps; i++) {
      await touch('touchMove', from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps)
      await page.waitForTimeout(pause)
    }
    if (release) await touch('touchEnd')
  }
  const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` })
  const tab = (name) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click()
  const settle = () => page.waitForTimeout(700)
  return { context, page, swipe, touch, shot, tab, settle }
}

const tests = {
  async 'Erster Start'(open) {
    const { page, shot } = await open({ onboard: false })
    await shot('00-start')
    await page.getByText('Ein ruhiger Ort für deinen Tag').waitFor()
  },
  async 'Auf dem iPhone kommt zuerst der Homescreen-Hinweis'(open) {
    const { page, shot } = await open({ onboard: false, ua: devices['iPhone 13'].userAgent })
    await page.getByText('Leg die App auf deinen Homescreen').waitFor()
    await shot('00-homescreen')
  },
  async 'Auf dem Homescreen füllt die App den ganzen Bildschirm'(open) {
    const phone = { width: 440, height: 956, top: 62, bottom: 34 }
    for (const window of [894, 956]) {
      const { page, shot, tab, settle } = await open({ homescreen: { ...phone, window } })
      await tab('Verlauf'); await settle()
      const box = (selector) => page.evaluate((s) => { const r = [...document.querySelectorAll(s)].find((e) => e.checkVisibility({ visibilityProperty: true })).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right } }, selector)
      assert.equal((await box('body')).bottom, phone.height, `Fenster ${window}: App endet nicht am Bildschirmrand`)
      // Rundum derselbe Abstand, bündig mit dem Inhalt darüber.
      const dock = await box('nav')
      assert.deepEqual([dock.left, phone.width - dock.right, phone.height - dock.bottom], [20, 20, 20], `Fenster ${window}: Leiste sitzt schief`)
      assert.equal(dock.left, (await box('h1')).left, `Fenster ${window}: Leiste ist nicht bündig mit dem Inhalt`)
      // iOS 26 zeichnet bis etwa 37 Punkte unter der Statusleiste weich.
      const brand = (await box('svg[aria-label="T-Mental"] path:last-child')).top
      assert.ok(brand >= phone.top + 37, `Fenster ${window}: Zeichen beginnt bei ${brand}`)
      await page.setViewportSize({ width: 440, height: 956 }); await settle()
      assert.equal((await box('body')).bottom, phone.height)
      await shot(`39-homescreen-${window}`)
      await page.context().close()
    }
  },
  async 'Heute blüht beim Öffnen auf, einmal'(open) {
    for (const [at, name] of [['2026-12-22T10:00:00', 'home-bloom'], ['2026-12-22T21:30:00', 'home-evening-bloom']]) {
      const { page, tab, settle, shot } = await open({ at })
      const film = page.locator('video')
      assert.ok((await film.getAttribute('poster')).includes(`${name}-poster`), 'Startbild fehlt')
      await page.waitForFunction(() => document.querySelector('video')?.currentTime > 1)
      await shot(`41-${name}`)
      await page.evaluate(() => { document.querySelector('video').currentTime = 4.6 })
      await film.waitFor({ state: 'detached' })
      await tab('Verlauf'); await settle(); await tab('Heute'); await settle()
      assert.equal(await page.locator('video:not([loop])').count(), 0, 'blüht beim Tabwechsel noch einmal')

      const leave = (hidden) => page.evaluate((hidden) => {
        for (const [key, value] of [['hidden', hidden], ['visibilityState', hidden ? 'hidden' : 'visible']]) Object.defineProperty(document, key, { configurable: true, get: () => value })
        document.dispatchEvent(new Event('visibilitychange'))
      }, hidden)
      await leave(true); await page.waitForTimeout(300); await leave(false); await settle()
      assert.equal(await page.locator('video:not([loop])').count(), 0, 'blüht nach einem kurzen Blick weg noch einmal')
      await leave(true); await page.clock.fastForward(11_000); await leave(false)
      await page.waitForFunction(() => document.querySelector('video:not([loop])')?.currentTime > 0.2)
      await page.context().close()
    }
  },
  async 'Bewegte Hintergründe laufen nur, wenn man sie sieht'(open) {
    const { page, tab, settle, shot, swipe } = await open()
    const running = () => page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => !v.paused).map((v) => v.closest('[data-film]').querySelector('img').src.match(/([a-z-]+?)-[\w-]{8}\.webp/)[1]))
    for (const [name, scene] of [['Tagebuch', 'journal'], ['Üben', 'practice'], ['Verlauf', 'history']]) {
      await tab(name); await settle()
      await page.waitForFunction(() => [...document.querySelectorAll('video[loop]')].some((v) => !v.paused && v.currentTime > 0.1))
      assert.deepEqual(await running(), [scene])
      await shot(`42-film-${scene}`)
    }
    await tab('Üben'); await settle()
    assert.deepEqual(await running(), ['practice'])
    await swipe([195, 520], [195, 80]); await settle()
    assert.deepEqual(await running(), [], 'läuft weggescrollt weiter')
    await tab('Üben'); await page.waitForTimeout(1200)
    assert.deepEqual(await running(), ['practice'], 'läuft oben nicht weiter')
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    assert.deepEqual(await running(), [], 'läuft unter einer Seite weiter')
    await page.getByRole('button', { name: 'Zurück', exact: true }).click(); await settle()
    await page.getByRole('button', { name: /Kurz ankommen/ }).click(); await settle()
    assert.deepEqual(await running(), [], 'läuft unter einer Übung weiter')
  },
  async 'Ohne Film bleibt das Bild stehen'(open) {
    const { page, tab, settle } = await open()
    const still = () => page.evaluate(() => document.querySelectorAll('video').length === 0 && [...document.querySelectorAll('[data-hero] img')].some((i) => i.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && i.naturalWidth > 0))
    // Stromsparmodus: Das iPhone lehnt das Abspielen ab.
    await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('', 'NotAllowedError')) })
    await page.reload(); await settle()
    assert.ok(await still(), 'Heute')
    await tab('Tagebuch'); await settle()
    assert.ok(await still(), 'Tagebuch')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload(); await settle()
    assert.ok(await still(), 'Bewegung reduzieren')
  },
  async 'Tastatur verdeckt das Textfeld nicht'(open) {
    const phone = { width: 440, height: 956, window: 894, top: 62, bottom: 34 }
    const top = 551 // Oberkante der Tastatur samt Leiste auf dem iPhone 16 Pro Max
    // iOS 26 verkleinert mit der Tastatur mal beide Höhen, mal nur die sichtbare. „stumm“ meldet gar nichts.
    for (const mode of ['beide', 'sichtbar', 'stumm']) {
      const { page, shot, settle } = await open({ homescreen: phone })
      await page.setViewportSize({ width: 440, height: 956 })
      await page.evaluate(({ mode, top }) => {
        const real = { window: 894, visual: 894 }
        Object.defineProperty(window, 'innerHeight', { get: () => real.window })
        Object.defineProperty(visualViewport, 'height', { get: () => real.visual })
        const tell = () => { dispatchEvent(new Event('resize')); visualViewport.dispatchEvent(new Event('resize')) }
        tell()
        addEventListener('focusin', (e) => {
          if (mode === 'stumm' || !e.target.matches('textarea')) return
          setTimeout(() => { real.visual = top; if (mode === 'beide') real.window = top; tell() }, 250)
        })
        // Nach dem Schließen bleibt `innerHeight` manchmal zu klein.
        addEventListener('focusout', () => setTimeout(() => { real.visual = 894; tell() }, 250))
      }, { mode, top })
      await page.getByRole('radio', { name: 'Okay' }).click(); await settle()
      await page.getByRole('button', { name: 'Magst du mehr dazu sagen?' }).click(); await settle()
      const note = page.getByLabel('Notiz')
      await note.scrollIntoViewIfNeeded(); await settle()
      await note.tap(); await page.waitForTimeout(1600)
      const rect = () => note.evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom } })
      const seen = await rect()
      await shot(`40-tastatur-${mode}`)
      assert.ok(seen.top >= 169 && seen.bottom <= top, `${mode}: Feld liegt bei ${seen.top} bis ${seen.bottom}, sichtbar ist 169 bis ${top}`)
      // Wächst der Text, bleibt die letzte Zeile zu sehen.
      await note.pressSequentially(Array.from({ length: 24 }, (_, i) => `Zeile ${i}`).join('\n')); await settle()
      assert.ok((await rect()).bottom <= top, `${mode}: Die letzte Zeile liegt bei ${(await rect()).bottom}`)
      await note.evaluate((e) => e.blur()); await settle()
      const after = await page.evaluate(() => ({ height: document.body.offsetHeight, open: document.documentElement.hasAttribute('data-keyboard') }))
      assert.deepEqual(after, { height: 956, open: false }, `${mode}: nach dem Schließen`)
      await page.context().close()
    }
  },
  async 'Stimmung antippen bleibt nach Neustart'(open) {
    const { page, shot, settle } = await open()
    await shot('01-heute-leer')
    await page.getByRole('radio', { name: 'Gut', exact: true }).click()
    await settle()
    await shot('02-heute-stimmung')
    await page.getByText('Magst du mehr dazu sagen?').click()
    await settle()
    await page.getByRole('button', { name: 'Ruhig', exact: true }).click()
    await page.getByRole('button', { name: 'Sport', exact: true }).click()
    await page.getByLabel('Notiz').fill('Kurz gelaufen')
    await shot('03-checkin')
    await page.getByRole('button', { name: 'Fertig' }).click()
    await settle()
    await page.reload()
    await page.getByText('Ruhig, Sport').waitFor()
    assert.equal(await page.getByRole('radio', { name: 'Gut', exact: true }).getAttribute('aria-checked'), 'true')
  },
  async 'Tag abschließen, mit Gelerntem'(open) {
    const { page, shot, tab, settle } = await open()
    await page.getByRole('button', { name: /Wie war dein Tag/ }).click()
    await settle()
    await page.getByRole('dialog').getByRole('radio', { name: 'Super', exact: true }).click()
    await shot('04-tag-stimmung')
    await page.getByRole('button', { name: 'Weiter' }).click(); await settle()
    await page.getByRole('textbox').fill('Spaziergang im Schnee')
    await shot('05-tag-text')
    await page.getByRole('button', { name: 'Weiter' }).click(); await settle()
    await page.getByRole('button', { name: 'Überspringen' }).click(); await settle()
    await page.getByLabel('Thema').fill('Mathe')
    await page.getByLabel('Was hast du verstanden?').fill('Ableitungen')
    await page.getByRole('radio', { name: 'Geht so' }).click()
    await page.getByLabel('Was ist noch offen?').fill('Kettenregel?')
    await shot('06-tag-gelernt')
    await page.getByRole('button', { name: 'Weiter' }).click(); await settle()
    await page.getByRole('textbox').fill('Früh aufstehen')
    await page.getByRole('button', { name: 'Tag abschließen' }).click()
    await page.getByText('Festgehalten.').waitFor(); await settle()
    await shot('07-tag-fertig')
    await page.getByRole('button', { name: 'Fertig', exact: true }).click(); await settle()
    await page.getByText('Spaziergang im Schnee').waitFor()
    await page.getByText('Kettenregel?').waitFor()
    await shot('08-heute-abgeschlossen')
    await tab('Tagebuch'); await settle()
    await shot('09-tagebuch')
    assert.equal(await page.getByRole('button', { name: /Mathe/ }).count(), 1)
    // Am nächsten Morgen ist das Mitgenommene wieder da.
    await page.clock.setFixedTime(new Date('2026-12-23T08:00:00'))
    await page.reload()
    await page.getByText('Früh aufstehen').waitFor()
    await page.getByText('Wie hast du geschlafen?').waitFor()
    await shot('10-heute-morgen')
  },
  async 'Zurückwischen, abbrechen und zu Ende führen'(open) {
    const { page, swipe, shot, tab, settle } = await open()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    await shot('11-schlaf')
    await swipe([5, 400], [90, 402], { pause: 30 }); await settle()
    assert.equal(await page.getByRole('heading', { name: 'Schlaf', level: 1 }).isVisible(), true, 'kurzes Ziehen federt zurück')
    await swipe([5, 400], [200, 402], { release: false })
    await shot('12-wischen')
    await page.waitForTimeout(100)
    await swipe([200, 402], [340, 402]); await settle()
    assert.equal(await page.getByRole('heading', { name: 'Schlaf', level: 1 }).count(), 0, 'weites Ziehen geht zurück')
  },
  async 'Senkrecht am Rand scrollen löst kein Zurück aus'(open) {
    const { page, swipe, tab, settle } = await open()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    await swipe([10, 600], [16, 250]); await settle()
    assert.equal(await page.getByRole('heading', { name: 'Schlaf', level: 1 }).count(), 1)
  },
  async 'Karte wegziehen, am Kopf und im Inhalt'(open) {
    const { page, swipe, shot, settle } = await open()
    await page.getByRole('radio', { name: 'Okay', exact: true }).click(); await settle()
    const sheet = page.getByRole('dialog')
    const show = async () => { await page.getByText('Magst du mehr dazu sagen?').click(); await settle(); assert.equal(await sheet.count(), 1) }
    await show()
    await swipe([195, 40], [195, 110], { pause: 30 }); await settle()
    assert.equal(await sheet.count(), 1, 'kurzes Ziehen federt zurück')
    await swipe([195, 40], [195, 300], { release: false })
    await shot('13-karte-ziehen')
    await swipe([195, 300], [195, 700]); await settle()
    assert.equal(await sheet.count(), 0, 'am Kopf wegziehen')
    await show()
    await swipe([195, 600], [195, 300]); await settle()
    assert.equal(await sheet.count(), 1, 'nach oben scrollt nur')
    const scrolled = await sheet.evaluate((el) => [...el.querySelectorAll('*')].find((n) => n.scrollTop > 0)?.scrollTop ?? 0)
    assert.ok(scrolled > 50, 'Inhalt ist gescrollt')
    await swipe([195, 200], [195, 700], { steps: 20 }); await settle()
    await swipe([195, 200], [195, 700]); await settle()
    assert.equal(await sheet.count(), 0, 'oben angekommen lässt sich der Inhalt wegziehen')
  },
  async 'Schließen beim Tippen verliert keinen Text'(open) {
    const { page, tab, settle } = await open()
    await page.getByRole('button', { name: 'Schreiben', exact: true }).click(); await settle()
    await page.getByLabel('Text').pressSequentially('Letzter Satz')
    await page.reload()
    await tab('Tagebuch')
    await page.getByText('Letzter Satz').waitFor()
  },
  async 'Leerer Eintrag verschwindet, Löschen lässt sich zurücknehmen'(open) {
    const { page, shot, tab, settle } = await open()
    await tab('Tagebuch')
    await page.getByText('Noch ganz leer').waitFor()
    await page.getByRole('button', { name: 'Neuer Eintrag' }).click(); await settle()
    await shot('14-neuer-eintrag')
    await page.getByRole('button', { name: /Dankbarkeit/ }).click(); await settle()
    await page.getByRole('button', { name: 'Fertig' }).click(); await settle()
    await page.getByText('Noch ganz leer').waitFor()
    await page.getByRole('button', { name: 'Neuer Eintrag' }).click(); await settle()
    await page.getByRole('button', { name: /Frei schreiben/ }).click(); await settle()
    await page.getByLabel('Text').fill('Ein Gedanke')
    await shot('15-schreiben')
    await page.getByRole('button', { name: 'Fertig' }).click(); await settle()
    await page.getByText('Ein Gedanke').click(); await settle()
    await page.getByLabel('Text').fill('Ein Gedanke, ergänzt')
    await page.getByRole('button', { name: 'Eintrag löschen' }).click()
    await page.getByText('Noch ganz leer').waitFor(); await settle()
    await shot('16-geloescht')
    await page.getByRole('button', { name: 'Rückgängig' }).click()
    await page.getByText('Ein Gedanke, ergänzt').waitFor()
    await page.getByLabel('Tagebuch durchsuchen').fill('gibtsnicht')
    await page.getByText('Nichts gefunden').waitFor()
  },
  async 'Ruhe startet sofort und merkt sich die Übung'(open) {
    const { page, shot, tab, settle } = await open()
    await page.getByRole('button', { name: 'Ruhe', exact: true }).click(); await settle()
    await page.getByText('Einatmen').waitFor()
    await page.waitForTimeout(2500)
    await shot('17-ruhe')
    await page.getByText('Ausatmen').waitFor()
    await page.clock.fastForward(130_000)
    await page.getByText('Geschafft.').waitFor(); await settle()
    await page.getByRole('button', { name: 'Fertig', exact: true }).click(); await settle()
    await tab('Verlauf'); await settle()
    await page.getByRole('button', { name: /22\. Dezember/ }).last().click(); await settle()
    await page.getByText('Ruhig werden').waitFor()
    await shot('18-tag')
  },
  async 'Übungen öffnen und laufen'(open) {
    const { page, shot, tab, settle } = await open()
    await tab('Üben'); await settle()
    await shot('19-ueben')
    await page.getByRole('button', { name: /Box-Atmung/ }).click(); await settle()
    await shot('20-box')
    await page.getByRole('button', { name: 'Start' }).click()
    await page.getByText('Einatmen').waitFor()
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await page.getByRole('button', { name: 'Schließen' }).click(); await settle()
    await page.getByRole('button', { name: /5-4-3-2-1/ }).click(); await settle()
    for (let i = 1; i <= 5; i++) await page.getByRole('button', { name: `${i} von 5` }).click()
    await shot('21-sinne')
    await page.getByRole('button', { name: 'Weiter' }).click(); await settle()
    await page.getByText('4 Dinge, die du spürst').waitFor()
    await page.getByRole('button', { name: 'Schließen' }).click(); await settle()
    await page.getByRole('button', { name: /Kurz ankommen/ }).click(); await settle()
    await page.getByRole('button', { name: 'Start' }).click()
    await page.getByText('Schön, dass du dir kurz Zeit nimmst.').waitFor(); await settle()
    await shot('22-audio')
    await page.getByRole('button', { name: 'Abschnitt weiter' }).click()
    await page.getByText('Setz dich so hin').waitFor()
    await page.getByRole('button', { name: 'Schließen' }).click(); await settle()
    await page.getByRole('button', { name: /^Stille/ }).click(); await settle()
    await shot('23-stille')
    await page.getByRole('button', { name: 'Beginnen' }).click()
    await page.getByRole('timer').waitFor()
    await page.clock.fastForward(301_000)
    await page.getByText('Geschafft.').waitFor()
    await page.getByRole('button', { name: 'Fertig', exact: true }).click(); await settle()
  },
  async 'Otto spricht zuerst, Lana auf Wunsch'(open) {
    const { page, shot, tab, settle } = await open()
    await page.evaluate(() => {
      window.played = []
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () { if (this.src.includes('.mp3')) window.played.push(this.src); return play.call(this) }
    })
    const listen = async () => {
      await tab('Üben'); await settle()
      await page.getByRole('button', { name: /Kurz ankommen/ }).click(); await settle()
      await page.getByRole('button', { name: 'Start' }).click(); await settle()
      await page.getByRole('button', { name: 'Schließen' }).click(); await settle()
      return page.evaluate(() => window.played.at(-1))
    }
    const otto = await listen()
    await tab('Heute'); await settle()
    await page.getByRole('button', { name: 'Einstellungen' }).click(); await settle()
    const choice = (name) => page.getByRole('radiogroup', { name: 'Stimme' }).getByRole('radio', { name })
    assert.equal(await choice('Otto').getAttribute('aria-checked'), 'true')
    await choice('Lana').click(); await settle()
    await shot('40-stimme')
    await page.getByRole('button', { name: 'Zurück' }).click(); await settle()
    const lana = await listen()
    assert.ok(otto && lana && otto !== lana, `Otto: ${otto}, Lana: ${lana}`)
  },
  async 'Schwerer Tag: eigene Liste anlegen und abhaken'(open) {
    const { page, shot, settle } = await open()
    await page.getByRole('radio', { name: 'Naja', exact: true }).click(); await settle()
    await page.getByText('Du musst jetzt nichts schaffen.').waitFor()
    await page.getByRole('button', { name: /Was hilft dir/ }).click(); await settle()
    await page.getByRole('button', { name: 'Musik hören' }).click()
    await page.getByLabel('Etwas Eigenes').fill('Oma anrufen')
    await page.getByLabel('Etwas Eigenes').press('Enter')
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-pressed=true]')].some((b) => b.textContent === 'Oma anrufen'))
    assert.equal(await page.getByLabel('Etwas Eigenes').inputValue(), '')
    await shot('31-liste')
    // Fehltipp: Eigenes bleibt zum Zurücknehmen stehen
    const own = page.getByRole('dialog').getByRole('button', { name: 'Oma anrufen' })
    await own.click()
    assert.equal(await own.getAttribute('aria-pressed'), 'false')
    await own.click()
    await page.getByRole('button', { name: 'Fertig' }).click(); await settle()
    await page.getByRole('button', { name: 'Oma anrufen' }).click(); await settle()
    await shot('32-schwerer-tag')
    await page.reload()
    await page.waitForFunction(() => [...document.querySelectorAll('[aria-pressed=true]')].some((b) => b.textContent === 'Oma anrufen'))
    await page.getByRole('radio', { name: 'Gut', exact: true }).click(); await settle()
    assert.equal(await page.getByText('Was dir guttut').count(), 0, 'an guten Tagen bleibt „Heute“ schlank')
  },
  async 'Stimmung darf sich über den Tag ändern'(open) {
    const { page, shot, tab, settle } = await open({ at: '2026-12-22T09:00:00' })
    await page.getByRole('radio', { name: 'Naja', exact: true }).click(); await settle()
    await page.getByRole('radio', { name: 'Okay', exact: true }).click(); await settle()
    assert.equal(await page.getByRole('list', { name: 'Im Lauf des Tages' }).count(), 0, 'gleich umentschieden zählt als Korrektur')
    await page.clock.setFixedTime(new Date('2026-12-22T18:00:00'))
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await page.getByRole('heading', { name: 'Und wie geht’s dir jetzt?' }).waitFor()
    await page.getByRole('radio', { name: 'Gut', exact: true }).click(); await settle()
    assert.equal(await page.getByRole('list', { name: 'Im Lauf des Tages' }).getByRole('listitem').count(), 2)
    await shot('33-verlauf-des-tages')
    await tab('Verlauf'); await settle()
    await page.getByRole('button', { name: /^Dienstag, 22/ }).click(); await settle()
    await page.getByRole('heading', { name: 'Im Lauf des Tages' }).waitFor()
  },
  async 'Schwerer nach der Übung: anderes anbieten und merken'(open) {
    const { page, shot, settle } = await open({ at: '2026-12-22T12:00:00' })
    const main = page.getByRole('main')
    await main.getByRole('button', { name: /Ruhig werden/ }).waitFor()
    await page.getByRole('button', { name: 'Ruhe', exact: true }).click(); await settle()
    await page.getByText('Einatmen').waitFor()
    await page.clock.fastForward(130_000)
    await page.getByText('Wie ist es jetzt?').waitFor(); await settle()
    await page.getByRole('radio', { name: 'Schwerer' }).click(); await settle()
    await page.getByText('du hast nichts falsch gemacht').waitFor()
    await shot('34-schwerer')
    await page.getByRole('dialog').getByRole('button', { name: /5-4-3-2-1/ }).click(); await settle()
    await page.getByText('5 Dinge, die du siehst').waitFor()
    await page.getByRole('button', { name: 'Schließen' }).click(); await settle()
    await main.getByRole('button', { name: /Nur hören/ }).waitFor()
    assert.equal(await main.getByRole('button', { name: /Ruhig werden/ }).count(), 0, 'nicht gleich wieder vorschlagen')
  },
  async 'Geparktes taucht erst zur gewählten Zeit auf'(open) {
    const { page, shot, tab, settle } = await open()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    await page.getByRole('button', { name: /^Gedanken parken/ }).click(); await settle()
    await page.getByLabel('Gedanke', { exact: true }).fill('Steuer machen')
    await page.getByRole('radio', { name: 'Abends' }).click()
    await shot('35-parken')
    await page.getByRole('button', { name: 'Fertig' }).click(); await settle()
    await page.clock.setFixedTime(new Date('2026-12-23T09:00:00'))
    await page.reload()
    await page.getByRole('heading', { name: 'Wie geht’s dir heute?' }).waitFor(); await settle()
    assert.equal(await page.getByText('Steuer machen').count(), 0)
    await page.clock.setFixedTime(new Date('2026-12-23T17:30:00'))
    await page.reload()
    await page.getByText('Steuer machen').waitFor()
  },
  async 'Was auffällt, kommt mit einem Tipp auf die Liste'(open) {
    const { page, shot, tab, settle } = await open()
    const day = (n, mood, influence) => ({ date: `2026-12-${String(n).padStart(2, '0')}`, mood, influences: [influence], updatedAt: 1 })
    const days = [1, 2, 3].map((n) => day(n, 5, 'sport')).concat([4, 5, 6].map((n) => day(n, 2, 'work')))
    writeFileSync(`${OUT}/muster.json`, JSON.stringify({ app: 't-mental', version: 1, days, entries: [], sessions: [] }))
    await page.getByRole('button', { name: 'Einstellungen' }).click(); await settle()
    await page.getByRole('button', { name: /Gut zu wissen/ }).click(); await settle()
    await page.getByText('Sie stellt keine Diagnosen').waitFor()
    await shot('36-gut-zu-wissen')
    await page.getByRole('button', { name: 'Fertig' }).click(); await settle()
    await page.locator('input[type=file]').setInputFiles(`${OUT}/muster.json`)
    await tab('Verlauf'); await settle()
    await page.getByRole('button', { name: 'Auf meine Liste' }).click(); await settle()
    assert.equal(await page.getByRole('button', { name: 'Auf meine Liste' }).count(), 0)
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /Was mir guttut/ }).click(); await settle()
    assert.equal(await page.getByRole('button', { name: 'Mich bewegen' }).getAttribute('aria-pressed'), 'true')
  },
  async 'Gedanken-Check Schritt für Schritt'(open) {
    const { page, shot, tab, settle } = await open()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /Gedanken-Check/ }).click(); await settle()
    await page.getByRole('textbox').fill('Prüfung')
    await page.getByRole('button', { name: 'Weiter' }).click(); await settle()
    await page.getByRole('textbox').fill('Ich schaffe das nie')
    await shot('24-gedanke')
  },
  async 'Schlafklänge sind nahtlose Aufnahmen'(open) {
    const { page, tab, settle } = await open()
    await page.evaluate(() => {
      window.played = []
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () { if (this.localName === 'audio') window.played.push(this.src); return play.call(this) }
    })
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    const loud = {}
    for (const name of ['Regen', 'Meer', 'Wind', 'Tiefes Rauschen']) {
      await page.evaluate(() => { window.played = [] })
      await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
      // Zuerst kommt eine stille Datei, dann die Schleife.
      await page.waitForFunction(() => window.played.length > 1)
      const loop = await page.evaluate(async () => {
        const view = new DataView(await (await fetch(window.played.at(-1))).arrayBuffer())
        const left = (i) => view.getInt16(44 + i * 4, true)
        const count = view.getUint32(40, true) / 4
        let step = 0
        let loud = 0
        for (let i = 1; i < count; i++) { step = Math.max(step, Math.abs(left(i) - left(i - 1))); loud += left(i) ** 2 }
        return { stereo: view.getUint16(22, true) === 2, seconds: count / view.getUint32(24, true), step, seam: Math.abs(left(0) - left(count - 1)), loud: Math.sqrt(loud / count) }
      })
      assert.ok(loop.stereo && loop.seconds === 60 && loop.loud > 100 && loop.seam <= loop.step, `${name}: ${JSON.stringify(loop)}`)
      loud[name] = loop.loud
    }
    assert.ok(loud.Regen < loud['Tiefes Rauschen'] * 0.3, `Regen ist zu laut: ${JSON.stringify(loud)}`)
  },
  async 'Schlafklang blendet am Ende des Timers aus'(open) {
    const { page, tab, settle } = await open()
    await page.evaluate(() => {
      window.played = []
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () { if (this.localName === 'audio') { window.element = this; window.played.push(this.src) } return play.call(this) }
    })
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    await page.getByRole('button', { name: /^Meer/ }).click()
    await page.waitForFunction(() => window.played.length === 2)
    await page.evaluate(() => { const now = Date.now; Date.now = () => now() + 29.8 * 60_000 })
    await page.waitForFunction(() => window.played.length === 3)
    const tail = await page.evaluate(async () => {
      const view = new DataView(await (await fetch(window.played[2])).arrayBuffer())
      const loud = (from, to) => { let sum = 0; for (let i = from * 32000; i < to * 32000; i++) sum += Math.abs(view.getInt16(44 + i * 4, true)); return sum / (to - from) / 32000 }
      return { seconds: view.getUint32(40, true) / 4 / view.getUint32(24, true), start: loud(0, 2), end: loud(19, 20) }
    })
    assert.ok(tail.seconds === 20 && tail.start > 300 && tail.end < tail.start / 50, JSON.stringify(tail))
    await page.evaluate(() => { window.element.currentTime = 19.7 })
    await page.getByRole('button', { name: /^Meer/, pressed: false }).waitFor()
  },
  async 'Schlafklang läuft weiter und hört auf'(open) {
    const { page, shot, tab, settle } = await open()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Schlaf/ }).click(); await settle()
    await page.getByRole('button', { name: /Regen/ }).click(); await settle()
    await page.getByText('noch 30 Min.').waitFor()
    await shot('25-klang')
    await tab('Heute')
    await page.getByRole('button', { name: 'Klang stoppen' }).click(); await settle()
    assert.equal(await page.getByRole('button', { name: 'Klang stoppen' }).count(), 0)
  },
  async 'Sichern, alles löschen, einspielen'(open) {
    const { page, shot, tab, settle } = await open()
    await page.getByRole('radio', { name: 'Naja', exact: true }).click()
    await page.getByRole('button', { name: 'Einstellungen' }).click(); await settle()
    await shot('26-einstellungen')
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Sicherung speichern/ }).click()])
    const file = `${OUT}/sicherung.json`
    await download.saveAs(file)
    assert.equal(JSON.parse(readFileSync(file, 'utf8')).days[0].mood, 2)
    await settle()
    await page.getByRole('button', { name: 'Alles löschen' }).click(); await settle()
    await shot('27-loeschen')
    await page.getByRole('button', { name: 'Abbrechen' }).click(); await settle()
    await page.getByRole('button', { name: 'Alles löschen' }).click(); await settle()
    await page.getByRole('dialog').getByRole('button', { name: 'Alles löschen' }).click()
    await page.getByText('Ein ruhiger Ort für deinen Tag').waitFor()
    writeFileSync(`${OUT}/kaputt.json`, '{"app":"t-mental","version":1,"days":[{}],"entries":[],"sessions":[]}')
    await page.locator('input[type=file]').setInputFiles(`${OUT}/kaputt.json`)
    await page.getByText('Die Datei ist beschädigt.').waitFor()
    await page.locator('input[type=file]').setInputFiles(file)
    await page.getByRole('heading', { name: 'Wie geht’s dir heute?' }).waitFor()
    await page.waitForFunction(() => document.querySelector('[aria-label="Naja"]')?.getAttribute('aria-checked') === 'true')
    await tab('Verlauf'); await settle()
    await shot('28-verlauf-wenig')
  },
  async 'Zurück-Taste schließt erst Karte, dann Seite'(open) {
    const { page, tab, settle } = await open()
    await tab('Verlauf'); await settle()
    await page.getByRole('button', { name: /^Dienstag, 22/ }).click(); await settle()
    await page.getByRole('button', { name: /Schlaf eintragen/ }).click(); await settle()
    await page.goBack(); await settle()
    assert.equal(await page.getByRole('dialog').count(), 0)
    assert.equal(await page.getByRole('heading', { name: 'Heute', level: 1 }).count(), 1)
    await page.goBack(); await settle()
    assert.equal(await page.getByRole('heading', { name: 'Heute', level: 1 }).count(), 0)
    assert.equal(page.url(), URL)
  },
  async 'Läuft ohne Internet'(open) {
    const { page, context } = await open()
    await page.evaluate(() => navigator.serviceWorker.ready)
    await page.waitForTimeout(1500)
    await context.setOffline(true)
    await page.reload()
    await page.getByRole('heading', { name: 'Wie geht’s dir heute?' }).waitFor()
  },
  async 'Kleines Gerät'(open) {
    const { page, shot, tab, settle } = await open({ device: 'iPhone SE' })
    await page.getByRole('radio', { name: 'Gut', exact: true }).click(); await settle()
    await shot('29-heute-klein')
    for (const t of ['Tagebuch', 'Üben', 'Verlauf', 'Heute']) {
      await tab(t); await settle()
      const wide = await page.evaluate(() => [...document.querySelectorAll('main')].filter((m) => m.scrollWidth > m.clientWidth + 1).length)
      assert.equal(wide, 0, `${t} ragt seitlich heraus`)
    }
    await page.getByRole('button', { name: 'Ruhe', exact: true }).click(); await settle()
    await shot('30-ruhe-klein')
    await page.clock.fastForward(130_000)
    await page.getByText('Wie ist es jetzt?').waitFor(); await settle()
    await page.getByRole('radio', { name: 'Schwerer' }).click(); await settle()
    await shot('37-danach-klein')
    await page.getByRole('button', { name: 'Fertig', exact: true }).click(); await settle()
    await tab('Üben'); await settle()
    await page.getByRole('button', { name: /^Stille/ }).click(); await settle()
    await shot('38-stille-klein')
  },
}

const queue = Object.entries(tests).filter(([name]) => !only || name.toLowerCase().includes(only.toLowerCase()))
let failed = 0
async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, test] = next
    const run = { problems: [] }
    try {
      await test(opener(run))
      assert.deepEqual(run.problems, [])
      console.log(`✓ ${name}`)
    } catch (e) {
      const picture = `${OUT}/fehler-${++failed}.png`
      await run.page?.screenshot({ path: picture }).catch(() => {})
      console.log(`✗ ${name}  (${picture})\n  ${[...String(e.message).split('\n').slice(0, 6), ...run.problems].join('\n  ')}`)
    }
    await run.context?.close()
  }
}
await Promise.all(Array.from({ length: Number(process.env.WORKERS ?? 3) }, worker))
await browser.close()
stop()
console.log(failed ? `\n${failed} fehlgeschlagen` : '\nAlles in Ordnung')
process.exit(failed ? 1 : 0)
