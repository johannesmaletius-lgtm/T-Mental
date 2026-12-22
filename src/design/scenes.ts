/*
 * Bilder der App
 * ──────────────
 * Fertige Bilder liegen in design/art/ und heißen wie unten, z. B. design/art/sleep.webp.
 * Datei austauschen genügt, die App nimmt sie beim nächsten Bauen von selbst.
 */
export const SCENES = [
  'home', 'home-evening', 'mood', 'close-day', 'done',
  'journal', 'learning', 'gratitude', 'thought', 'park',
  'practice', 'breath', 'listen', 'silence', 'grounding', 'sleep',
  'history', 'day', 'settings', 'welcome', 'private',
] as const

export type SceneId = (typeof SCENES)[number]

const files = import.meta.glob<string>('../../design/art/*.webp', { eager: true, query: '?url', import: 'default' })

/** Ein einzelnes Bild, `undefined`, solange es noch fehlt. */
export const art = (name: string): string | undefined => files[`../../design/art/${name}.webp`]

/** Hintergrund einer Seite und, falls vorhanden, die freigestellte Ebene davor (`<name>-front`). */
export const sceneArt = (id: SceneId) => ({ back: art(id), front: art(`${id}-front`) })
