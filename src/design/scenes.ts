/*
 * Bilder der App
 * ──────────────
 * Alle Bilder liegen in design/art/ und heißen wie unten, z. B. design/art/sleep.webp.
 * Datei ablegen oder ersetzen genügt, die App nimmt sie beim nächsten Bauen von selbst.
 * Filme dazu liegen in design/motion/: `<name>-loop.mp4` läuft endlos, `<name>-bloom.mp4` einmal beim Öffnen.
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

const named = (files: Record<string, string>) => new Map(Object.entries(files).map(([path, url]) => [path.replace(/^.*\/|\.\w+$/g, ''), url]))
const byName = named(import.meta.glob<string>('../../design/art/*.webp', { eager: true, query: '?url', import: 'default' }))
const films = named(import.meta.glob<string>(['../../design/motion/*-loop.mp4', '../../design/motion/*-bloom.mp4', '../../design/motion/*-bloom-poster.webp'], { eager: true, query: '?url', import: 'default' }))

/** Ein einzelnes Bild, `undefined`, wenn es keins gibt. */
export const art = (name: string): string | undefined => byName.get(name) ?? byName.get(STAND_IN[name])

/** Hintergrund einer Seite und, falls vorhanden, die freigestellte Ebene davor (`<name>-front`). */
export const sceneArt = (id: SceneId) => ({ back: art(id), front: art(`${id}-front`) })

export interface SceneFilm {
  src: string
  /** Erstes Bild, nur bei einmaligen Filmen: Sie beginnen anders als das Standbild. */
  poster?: string
  loop: boolean
}
/** Der Film zu einer Seite, `undefined`, wenn sie stillsteht. */
export function sceneFilm(id: SceneId): SceneFilm | undefined {
  const loop = films.get(`${id}-loop`)
  if (loop) return { src: loop, loop: true }
  const bloom = films.get(`${id}-bloom`)
  return bloom ? { src: bloom, poster: films.get(`${id}-bloom-poster`), loop: false } : undefined
}
