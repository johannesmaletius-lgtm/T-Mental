import { depth, getNav, goBack, onNavChange, toast } from './nav/nav'

/** Alles, was die Web-App an das Gerät anpasst. */

export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

/** Misst die Bildschirmtastatur, damit Textfelder darüber bleiben. */
function trackKeyboard() {
  const vv = window.visualViewport
  if (!vv) return
  const root = document.documentElement
  let open = false
  const update = () => {
    const hidden = Math.round(window.innerHeight - vv.height * vv.scale)
    const next = hidden > 120 && vv.scale < 1.05
    root.style.setProperty('--keyboard', next ? `${hidden}px` : '0px')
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
 * Auf dem iPhone übernimmt das die eigene Wischgeste.
 */
function handleBackButton() {
  if (isIOS) return
  let guarded = false
  let ignoreNext = false
  onNavChange(() => {
    const deep = depth() > 0
    if (deep && !guarded) {
      guarded = true
      history.pushState({ inside: true }, '')
    } else if (!deep && guarded) {
      guarded = false
      ignoreNext = true
      history.back()
    }
  })
  addEventListener('popstate', () => {
    if (ignoreNext) {
      ignoreNext = false
      return
    }
    // Ist danach noch etwas offen, setzt der Lauscher oben gleich die nächste Sperre.
    guarded = false
    goBack()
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
  trackKeyboard()
  if (import.meta.env.MODE !== 'preview') handleBackButton()
  handleEscape()
  // Ohne diesen Lauscher reagiert :active auf dem iPhone nicht.
  document.addEventListener('touchstart', () => {}, { passive: true })
  void watchForUpdates()
}
