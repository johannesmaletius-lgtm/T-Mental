/*
 * Bilder der App
 * ──────────────
 * Fertige Bilder liegen in design/art/ und heißen wie unten, z. B. design/art/sleep.webp.
 * Datei ablegen genügt, die App nimmt sie beim nächsten Bauen von selbst.
 *
 * Fehlt ein Bild, springt das nächste aus der Reihe ein. Was in design/art/vorlaeufig/ liegt,
 * ist aus den Entwürfen ausgeschnitten und wird vom gleichnamigen fertigen Bild ersetzt.
 */
const FALLBACKS = {
  home: [],
  'home-evening': ['home'],
  mood: [],
  'close-day': ['mood'],
  journal: [],
  learning: ['journal'],
  gratitude: ['journal'],
  thought: ['discover'],
  park: ['journal'],
  practice: ['discover'],
  breath: [],
  listen: [],
  silence: ['breath'],
  grounding: ['discover'],
  done: ['mood'],
  helps: ['profile'],
  sleep: ['breath'],
  history: ['profile'],
  day: ['journal'],
  settings: ['profile'],
  welcome: ['home'],
  private: ['profile'],
} satisfies Record<string, string[]>

export type SceneId = keyof typeof FALLBACKS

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
export function sceneArt(id: SceneId) {
  const name = [id, ...FALLBACKS[id]].find((n) => byName.has(n))
  return { back: name && art(name), front: name && art(`${name}-front`) }
}
