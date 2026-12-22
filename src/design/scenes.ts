/*
 * Bilder der App
 * ──────────────
 * Alle Bilder liegen in design/art/ und heißen wie unten, z. B. design/art/sleep.webp.
 * Datei ablegen oder ersetzen genügt, die App nimmt sie beim nächsten Bauen von selbst.
 */
export const SCENES = [
  'home', 'home-evening', 'mood', 'close-day', 'done', 'helps',
  'journal', 'learning', 'gratitude', 'thought', 'park', 'day',
  'practice', 'breath', 'listen', 'silence', 'grounding', 'sleep',
  'history', 'settings', 'welcome', 'private',
] as const
export type SceneId = (typeof SCENES)[number]

/** Noch nicht gelieferte Bilder und wer solange einspringt */
const STAND_IN: Record<string, SceneId> = { helps: 'settings', 'card-helps': 'settings', 'card-hear': 'history' }

const files = Object.entries(import.meta.glob<string>('../../design/art/*.webp', { eager: true, query: '?url', import: 'default' }))
const byName = new Map(files.map(([path, url]) => [path.replace(/^.*\/|\.\w+$/g, ''), url]))

/** Ein einzelnes Bild, `undefined`, wenn es keins gibt. */
export const art = (name: string): string | undefined => byName.get(name) ?? byName.get(STAND_IN[name])

/** Hintergrund einer Seite und, falls vorhanden, die freigestellte Ebene davor (`<name>-front`). */
export const sceneArt = (id: SceneId) => ({ back: art(id), front: art(`${id}-front`) })
