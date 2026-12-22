import type { Day, DayKey, Entry, EntryKind, LearningEntry } from '../data/types'

export type FeedFilter = 'all' | 'day' | EntryKind
export type FeedItem = { type: 'day'; day: Day } | { type: 'entry'; entry: Entry }
export interface FeedGroup {
  date: DayKey
  items: FeedItem[]
}

/** Alle Texte eines Eintrags in Lesereihenfolge, für Vorschau und Suche. */
export function entryTexts(e: Entry): string[] {
  const parts = {
    free: () => (e.kind === 'free' ? [e.text, e.prompt] : []),
    gratitude: () => (e.kind === 'gratitude' ? e.items : []),
    learning: () => (e.kind === 'learning' ? [e.topic, e.text, e.open] : []),
    thought: () => (e.kind === 'thought' ? [e.thought, e.reframe, e.situation, e.pro, e.contra] : []),
    parked: () => (e.kind === 'parked' ? [e.text] : []),
  }[e.kind]()
  return parts.map((t) => t.trim()).filter(Boolean)
}
export const dayTexts = (d: Day) => [d.story, d.good, d.tomorrow, d.note].map((t) => t.trim()).filter(Boolean)

/** Leere Einträge werden beim Schließen verworfen. Die Startfrage allein zählt nicht als Inhalt. */
export function isEmptyEntry(e: Entry): boolean {
  return e.kind === 'free' ? !e.text.trim() : entryTexts(e).length === 0
}

const normalize = (s: string) => s.toLocaleLowerCase('de-DE')

export function buildFeed(days: Day[], entries: Entry[], options: { filter: FeedFilter; query?: string }): FeedGroup[] {
  const words = normalize(options.query ?? '').split(/\s+/).filter(Boolean)
  const matches = (texts: string[]) => {
    const haystack = normalize(texts.join('\n'))
    return words.every((w) => haystack.includes(w))
  }
  const groups = new Map<DayKey, FeedItem[]>()
  const add = (date: DayKey, item: FeedItem) => groups.set(date, [...(groups.get(date) ?? []), item])

  if (options.filter === 'all' || options.filter === 'day') {
    for (const day of days) {
      const texts = dayTexts(day)
      if (texts.length && matches(texts)) add(day.date, { type: 'day', day })
    }
  }
  if (options.filter !== 'day') {
    for (const entry of [...entries].sort((a, b) => b.createdAt - a.createdAt)) {
      if (options.filter !== 'all' && entry.kind !== options.filter) continue
      if (!isEmptyEntry(entry) && matches(entryTexts(entry))) add(entry.date, { type: 'entry', entry })
    }
  }
  return [...groups].map(([date, items]) => ({ date, items })).sort((a, b) => b.date.localeCompare(a.date))
}

/** Gelerntes, bei dem noch eine Frage offen ist, das Neueste zuerst. */
export function openLearnings(entries: Entry[]): LearningEntry[] {
  return entries
    .filter((e): e is LearningEntry => e.kind === 'learning' && e.open.trim() !== '' && e.confidence !== 3)
    .sort((a, b) => b.createdAt - a.createdAt)
}

/** Bereits benutzte Themen, das zuletzt benutzte zuerst. */
export function knownTopics(entries: Entry[]): string[] {
  const topics = entries
    .filter((e): e is LearningEntry => e.kind === 'learning')
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((e) => e.topic.trim())
    .filter(Boolean)
  return [...new Set(topics)]
}
