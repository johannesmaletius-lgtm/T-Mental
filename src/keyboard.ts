import { prefersReducedMotion } from './design/motion'

/** Felder, bei denen eine Tastatur aufgeht */
const WRITABLE = 'textarea, input:not([type]), input[type=text], input[type=search]'
export const writing = () => {
  const el = document.activeElement
  return el instanceof HTMLElement && el.matches(WRITABLE) ? (el as HTMLTextAreaElement | HTMLInputElement) : null
}

/** So viel nimmt die Tastatur auf dem iPhone samt Leiste höchstens ein, falls sie sich nicht messen lässt. */
const GUESS = 0.46

function scrollerOf(el: HTMLElement) {
  let node = el.parentElement
  while (node && !/auto|scroll/.test(getComputedStyle(node).overflowY)) node = node.parentElement
  return node
}

/**
 * Hält Textfelder über der Tastatur.
 *
 * iOS 26 verkleinert bei Apps vom Homescreen mit der Tastatur auch `innerHeight`. Der übliche
 * Vergleich mit `visualViewport.height` ergibt dann null. Verglichen wird deshalb mit `appHeight`,
 * der Höhe ohne Tastatur.
 */
export function trackKeyboard(appHeight: () => number) {
  const root = document.documentElement
  const vv = window.visualViewport
  let field: ReturnType<typeof writing> = null
  let covered = 0
  let guessing = false
  let timer: ReturnType<typeof setTimeout> | undefined
  /** Wo zuletzt getippt wurde. In langen Texten steht dort der Cursor. */
  let tapped = 0

  /** Sichtbarer Bereich über der Tastatur, im Bereich, der scrollt */
  function visible(scroller: HTMLElement) {
    const box = scroller.getBoundingClientRect()
    const bar = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0
    return { top: box.top + bar + 12, bottom: Math.min(box.bottom, appHeight() - covered) - 16 }
  }

  function reveal(el: HTMLElement, scroller: HTMLElement, line: number) {
    const { top, bottom } = visible(scroller)
    const r = el.getBoundingClientRect()
    let by = 0
    if (r.height > bottom - top) by = Math.min(0, line - 40 - top) || Math.max(0, line + 40 - bottom)
    else if (r.top < top || r.bottom > bottom) by = (r.top + r.bottom - top - bottom) / 2
    if (by) scroller.scrollBy({ top: by, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  function update() {
    const el = writing()
    const hidden = el && vv && vv.scale < 1.05 ? Math.round(appHeight() - vv.height * vv.scale) : 0
    const next = hidden > 120 ? hidden : el && guessing ? Math.round(appHeight() * GUESS) : 0
    // Das iPhone schiebt sonst die ganze App nach oben.
    if (window.scrollY || root.scrollTop) window.scrollTo(0, 0)
    if (next === covered && el === field) return

    const scroller = el && scrollerOf(el)
    const before = el?.getBoundingClientRect().top ?? 0
    covered = next
    field = el
    root.style.setProperty('--keyboard', `${next}px`)
    root.toggleAttribute('data-keyboard', next > 0)
    if (!el || !scroller || !next) return
    // Beim Öffnen klappt das Bild über dem Inhalt ein. Das Feld bleibt erst stehen und gleitet dann an seinen Platz.
    scroller.scrollTop += el.getBoundingClientRect().top - before
    reveal(el, scroller, tapped + el.getBoundingClientRect().top - before)
  }

  vv?.addEventListener('resize', update)
  vv?.addEventListener('scroll', update)
  addEventListener('resize', update)
  addEventListener('pointerdown', (e) => (tapped = e.clientY), { capture: true, passive: true })
  addEventListener('focusin', () => {
    clearTimeout(timer)
    if (!writing()) return
    if (covered) update()
    // Meldet das iPhone gar nichts, ist die Tastatur trotzdem da.
    else if (/iPhone/.test(navigator.userAgent)) {
      timer = setTimeout(() => {
        guessing = true
        update()
      }, 700)
    }
  })
  addEventListener('focusout', () => {
    clearTimeout(timer)
    // Beim Wechsel ins nächste Feld bleibt die Tastatur offen.
    requestAnimationFrame(() => {
      if (writing()) return
      guessing = false
      update()
    })
  })
  // Wächst der Text beim Schreiben, bleibt die letzte Zeile zu sehen.
  addEventListener('input', () => {
    requestAnimationFrame(() => {
      const el = writing()
      const scroller = covered && el && scrollerOf(el)
      if (!scroller || el.selectionEnd !== el.value.length) return
      const over = el.getBoundingClientRect().bottom - visible(scroller).bottom
      if (over > 0) scroller.scrollTop += over
    })
  })
}
