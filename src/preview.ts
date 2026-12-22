import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { Database, setDatabase } from './data/db'
import { emptyDay } from './data/defaults'
import { draftEntry } from './data/entries'
import { setSettings } from './data/settings'
import type { Day, Entry, Level, Session } from './data/types'
import { addDays, dayKey, fromKey } from './lib/dates'

/*
 * Nur für die Vorschau-Datei (npm run build:preview): Speicher im Arbeitsspeicher
 * mit erfundenen Beispieldaten. In der echten App ist davon nichts enthalten.
 */
const STORIES = [
  ['Vormittags viel geschafft, danach mit Lea am Fluss spazieren gewesen.', 'Die Sonne am Nachmittag'],
  ['Ziemlich voller Tag. Am Abend endlich Ruhe.', 'Der Tee auf dem Balkon'],
  ['Training war anstrengend, aber ich bin drangeblieben.', 'Das Gefühl danach'],
  ['Lange telefoniert und viel gelacht.', 'Das Gespräch mit meiner Schwester'],
  ['Nicht mein Tag. Vieles lief anders als geplant.', 'Früh ins Bett gegangen'],
]

export async function setUpPreview() {
  const db = new Database({ indexedDB: new IDBFactory(), IDBKeyRange })
  setDatabase(db)
  setSettings({ onboarded: location.hash !== '#start', helps: ['Kurz rausgehen', 'Musik hören', 'Jemandem schreiben', 'Oma anrufen'] })

  const today = dayKey()
  const days: Day[] = []
  const sessions: Session[] = []
  for (let i = 1; i < 90; i++) {
    if (i % 9 === 4) continue
    const date = addDays(today, -i)
    const sport = i % 3 === 0
    const work = !sport && i % 4 !== 0
    const wave = Math.sin(i / 7)
    const mood = Math.max(1, Math.min(5, Math.round(3.1 + wave + (sport ? 0.9 : 0) - (work ? 0.4 : 0)))) as Level
    const [story, good] = STORIES[i % STORIES.length]
    const wrote = i % 2 === 1
    days.push({
      ...emptyDay(date),
      mood,
      moods: i === 1 ? [{ at: fromKey(date).setHours(9, 12), level: 2 }, { at: fromKey(date).setHours(14, 40), level: 3 }, { at: fromKey(date).setHours(20, 5), level: mood }] : [],
      did: i === 1 ? ['Musik hören'] : [],
      energy: Math.max(1, Math.min(5, mood + (i % 2) - 1)) as Level,
      feelings: mood >= 4 ? ['calm', 'grateful'] : mood === 3 ? ['calm'] : ['exhausted', 'restless'],
      influences: [sport ? 'sport' : work ? 'work' : 'friends', ...(i % 5 === 0 ? ['outside'] : [])],
      sleepHours: 6 + ((i * 7) % 6) / 2,
      sleepQuality: mood,
      story: wrote ? story : '',
      good: wrote ? good : '',
      tomorrow: i === 1 ? 'Vor dem Frühstück kurz rausgehen' : '',
      closedAt: wrote ? fromKey(date).getTime() : null,
      updatedAt: fromKey(date).getTime(),
    })
    if (i % 4 === 0) sessions.push({ id: `s${i}`, kind: 'breath', ref: 'calm', date, startedAt: fromKey(date).getTime(), seconds: 120, effect: i === 8 || i === 12 ? 'lighter' : null })
  }
  const at = (n: number, hour: number) => {
    const d = fromKey(addDays(today, -n))
    d.setHours(hour, 12)
    return { createdAt: d.getTime(), updatedAt: d.getTime() }
  }
  const entries: Entry[] = [
    { ...draftEntry('learning', { topic: 'Mathe', text: 'Die Ableitung zeigt, wie steil eine Kurve gerade ist.', confidence: 2, open: 'Wann brauche ich die Kettenregel?' }, addDays(today, -1)), ...at(1, 16) },
    { ...draftEntry('gratitude', { items: ['Kaffee in Ruhe', 'Eine Nachricht von Tom', 'Der Regen am Fenster'] }, addDays(today, -2)), ...at(2, 20) },
    { ...draftEntry('free', { prompt: 'Worauf freust du dich?', text: 'Auf ein Wochenende ohne Pläne. Ausschlafen, lesen, vielleicht kochen.' }, addDays(today, -3)), ...at(3, 19) },
    { ...draftEntry('thought', { situation: 'Rückmeldung zur Präsentation', thought: 'Alle fanden es schlecht.', pro: 'Einer hat gegähnt.', contra: 'Zwei haben nachgefragt und sich bedankt.', reframe: 'Es war nicht perfekt, aber es kam an.', beliefBefore: 80, beliefAfter: 30 }, addDays(today, -4)), ...at(4, 18) },
    { ...draftEntry('learning', { topic: 'Kochen', text: 'Zwiebeln brauchen Zeit und wenig Hitze.', confidence: 3 }, addDays(today, -5)), ...at(5, 21) },
  ]
  await db.days.bulkPut(days)
  await db.entries.bulkPut(entries)
  await db.sessions.bulkPut(sessions)
}
