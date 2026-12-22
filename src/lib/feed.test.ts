import { describe, expect, it } from 'vitest'
import { buildFeed, isEmptyEntry, knownTopics, openLearnings } from './feed'
import { day, entry } from './testing'

const days = [day('2026-12-21', { mood: 4, story: 'Langer Spaziergang am See' }), day('2026-12-22', { mood: 2 })]
const entries = [
  entry('free', '2026-12-22', { text: 'Über Müdigkeit nachgedacht' }),
  entry('learning', '2026-12-21', { topic: 'Mathe', text: 'Ableitungen', open: 'Kettenregel?', confidence: 2 }),
  entry('free', '2026-12-20', { prompt: 'Was war schön?', text: '  ' }),
  entry('learning', '2026-12-19', { topic: 'Mathe', text: 'Grenzwerte', open: 'geklärt', confidence: 3 }),
]

describe('buildFeed', () => {
  it('ordnet nach Tagen, das Neueste oben, und lässt Leeres weg', () => {
    const feed = buildFeed(days, entries, { filter: 'all' })
    expect(feed.map((g) => g.date)).toEqual(['2026-12-22', '2026-12-21', '2026-12-19'])
    expect(feed[1].items.map((i) => i.type)).toEqual(['day', 'entry'])
  })
  it('filtert nach Art', () => {
    expect(buildFeed(days, entries, { filter: 'day' })).toHaveLength(1)
    expect(buildFeed(days, entries, { filter: 'learning' }).map((g) => g.date)).toEqual(['2026-12-21', '2026-12-19'])
  })
  it('sucht ohne Groß- und Kleinschreibung, auch mit Umlauten und mehreren Wörtern', () => {
    expect(buildFeed(days, entries, { filter: 'all', query: 'ÜBER müdig' })).toHaveLength(1)
    expect(buildFeed(days, entries, { filter: 'all', query: 'see spaziergang' })[0].date).toBe('2026-12-21')
    expect(buildFeed(days, entries, { filter: 'all', query: 'gibtsnicht' })).toEqual([])
  })
})

describe('Einträge', () => {
  it('hält eine Startfrage ohne Text für leer', () => {
    expect(isEmptyEntry(entries[2])).toBe(true)
    expect(isEmptyEntry(entry('gratitude', '2026-12-22', { items: ['', ' ', 'Kaffee'] }))).toBe(false)
  })
  it('findet offene Fragen und Themen', () => {
    expect(openLearnings(entries).map((e) => e.open)).toEqual(['Kettenregel?'])
    expect(knownTopics(entries)).toEqual(['Mathe'])
  })
})
