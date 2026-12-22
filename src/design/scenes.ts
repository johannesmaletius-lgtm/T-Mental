/*
 * Bilder der App
 * ──────────────
 * Fertige Bilder liegen in design/art/ und heißen wie unten, z. B. design/art/sleep.webp.
 * Datei austauschen genügt, die App nimmt sie beim nächsten Bauen von selbst.
 *
 * Was in design/art/vorlaeufig/ liegt, ist aus den Entwürfen ausgeschnitten (nur noch Karten)
 * und wird vom gleichnamigen fertigen Bild ersetzt.
 */
export const SCENES = [
  'home', 'home-evening', 'mood', 'close-day', 'done',
  'journal', 'learning', 'gratitude', 'thought', 'park',
  'practice', 'breath', 'listen', 'silence', 'grounding', 'sleep',
  'history', 'day', 'settings', 'welcome', 'private',
] as const

export type SceneId = (typeof SCENES)[number]

/** Dateiname → Adresse. Fertige Bilder überschreiben gleichnamige vorläufige. */
export function indexArt(files: [path: string, url: string][]) {
  const early = ([path]: [string, string]) => path.includes('/vorlaeufig/')
  const name = (path: string) => path.replace(/^.*\/|\.\w+$/g, '')
  return new Map([...files.filter(early), ...files.filter((f) => !early(f))].map(([path, url]) => [name(path), url]))
}
const byName = indexArt(Object.entries(import.meta.glob<string>('../../design/art/**/*.{webp,png}', { eager: true, query: '?url', import: 'default' })))

/** Ein einzelnes Bild, `undefined`, solange es noch fehlt. */
export const art = (name: string): string | undefined => byName.get(name)

/** Hintergrund einer Seite und, falls vorhanden, die freigestellte Ebene davor (`<name>-front`). */
export const sceneArt = (id: SceneId) => ({ back: art(id), front: art(`${id}-front`) })
