import { depth, getNav, goBack, onNavChange, toast } from './nav/nav'

/** Alles, was die Web-App an das Gerät anpasst. */

export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

/** Um so viel ist die App höher als das Fenster, das der Browser meldet. */
let missing = 0

/**
 * iOS 26 meldet Apps vom Homescreen die Höhe ohne Statusleiste (WebKit-Fehler 301108).
 * Unten bliebe dann ein leerer Streifen. Also gilt die Höhe des Bildschirms, auch wenn
 * das Fenster später richtig gemeldet wird. So springt nichts.
 */
function fillScreen() {
  if (!isIOS || !isInstalled()) return
  const root = document.documentElement
  const update = () => {
    if (root.hasAttribute('data-keyboard')) return
    const top = parseFloat(getComputedStyle(root).getPropertyValue('--inset-top')) || 0
    const { width, height } = window.screen
    const full = window.innerHeight > window.innerWidth ? Math.max(width, height) : Math.min(width, height)
    const gap = full - window.innerHeight
    // Auf dem iPhone füllt die App immer den Bildschirm. Auf dem iPad kann sie ein kleineres Fenster sein.
    const fits = gap >= 0 && gap <= (/iPhone/.test(navigator.userAgent) ? 100 : top + 1)
    missing = fits ? gap : 0
    if (fits) root.style.setProperty('--app-height', `${full}px`)
    else root.style.removeProperty('--app-height')
    // Diese Funktion gibt es in Safari erst seit Version 26, genau wie den Weichzeichner.
    root.style.setProperty('--status-blur', top && CSS.supports('animation-timeline: scroll()') ? '22px' : '0px')
  }
  update()
  for (const event of ['resize', 'orientationchange', 'pageshow']) addEventListener(event, update)
}

/** Misst die Bildschirmtastatur, damit Textfelder darüber bleiben. */
function trackKeyboard() {
  const vv = window.visualViewport
  if (!vv) return
  const root = document.documentElement
  let open = false
  const update = () => {
    const hidden = Math.round(window.innerHeight - vv.height * vv.scale)
    const next = hidden > 120 && vv.scale < 1.05
    root.style.setProperty('--keyboard', next ? `${hidden + missing}px` : '0px')
    root.toggleAttribute('data-keyboard', next)
    // Das iPhone schiebt sonst die ganze App nach oben.
    if (window.scrollY || document.documentElement.scrollTop) window.scrollTo(0, 0)
    if (next && !open) requestAnimationFrame(() => document.activeElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }))
    open = next
  }
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
}

/**
 * Zurück-Taste auf Android und im Browser schließt erst Karten und Seiten, bevor sie die App verlässt.
 * Dafür liegt ein zusätzlicher Schritt im Verlauf, solange die App benutzt wird.
 * Auf dem iPhone übernimmt das die eigene Wischgeste.
 */
function handleBackButton() {
  if (isIOS) return
  const guard = () => {
    if (depth() > 0 && !history.state?.inside) history.pushState({ inside: true }, '')
  }
  onNavChange(guard)
  addEventListener('popstate', () => {
    if (history.state?.inside) return
    // War nichts mehr offen, hat der Schritt nur im Weg gelegen: gleich weiter zurück.
    if (!goBack()) history.back()
  })
}

function handleEscape() {
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && depth() > 0) goBack()
  })
}

/** Zeigt eine neue Version nur an. Neu geladen wird erst auf Wunsch, nie mitten im Schreiben. */
async function watchForUpdates() {
  if (!import.meta.env.PROD || import.meta.env.MODE === 'preview') return
  const { registerSW } = await import('virtual:pwa-register')
  const update = registerSW({
    onNeedRefresh: () => toast('Neue Version da', { label: 'Laden', run: () => void update(true) }, Infinity),
    onRegisteredSW: (_url, registration) => {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && !getNav().modals.length) void registration?.update().catch(() => {})
      })
    },
  })
}

export function setUpPlatform() {
  fillScreen()
  trackKeyboard()
  if (import.meta.env.MODE !== 'preview') handleBackButton()
  handleEscape()
  // Ohne diesen Lauscher reagiert :active auf dem iPhone nicht.
  document.addEventListener('touchstart', () => {}, { passive: true })
  void watchForUpdates()
}
