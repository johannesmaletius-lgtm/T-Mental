import { animate, type MotionValue, type Transition } from 'motion/react'

/*
 * Alle Bewegungen der App. Federn statt fester Dauer, damit sich jede Geste
 * jederzeit abfangen und umkehren lässt.
 */
export const motionTokens = {
  /** Seite schiebt sich von rechts herein */
  push: { type: 'spring', stiffness: 380, damping: 40, mass: 1 },
  /** Karte fährt von unten hoch */
  sheet: { type: 'spring', stiffness: 360, damping: 38, mass: 1 },
  /** Kleine Dinge: Auswahl, Aufklappen, Hinweise */
  soft: { type: 'spring', stiffness: 420, damping: 36, mass: 0.9 },
  /** Schritt zu Schritt in geführten Abläufen */
  step: { type: 'spring', stiffness: 300, damping: 34, mass: 1 },
  fade: { duration: 0.18, ease: 'easeOut' },
} satisfies Record<string, Transition>

/** Wie weit die Seite dahinter beim Öffnen mitwandert, in Prozent */
export const PUSH_PARALLAX = 28
/** Wie klein die App hinter einer großen Karte wird */
export const SHEET_BACKDROP_SCALE = 0.94

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Bewegt einen Wert federnd zum Ziel, oder sofort bei „Bewegung reduzieren“. */
export function springTo(value: MotionValue<number>, target: number, transition: Transition, velocity = 0): Promise<void> {
  if (prefersReducedMotion()) {
    value.set(target)
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    animate(value, target, { ...transition, velocity, onComplete: resolve } as Transition)
  })
}
