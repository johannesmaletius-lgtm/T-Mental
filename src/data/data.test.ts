import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { BackupError, eraseEverything, exportBackup, exportText, importBackup } from './backup'
import { getDay, logMood, removeDay, restoreDay, saveDay } from './days'
import { db } from './db'
import { draftEntry, getEntry, putEntry, removeEntry, restoreEntry } from './entries'
import { logSession } from './sessions'
import { addHelp, cleanSettings, getSettings, setSettings } from './settings'

beforeEach(eraseEverything)

const json = async () => JSON.stringify(await exportBackup())

describe('Tage', () => {
  it('ändert nur die übergebenen Felder', async () => {
    await saveDay('2026-12-22', { mood: 4, feelings: ['calm'] })
    await saveDay('2026-12-22', { story: 'Guter Tag' })
    expect(await getDay('2026-12-22')).toMatchObject({ mood: 4, feelings: ['calm'], story: 'Guter Tag' })
  })
  it('verliert bei gleichzeitigen Änderungen nichts', async () => {
    await Promise.all([saveDay('2026-12-22', { mood: 3 }), saveDay('2026-12-22', { good: 'Kaffee' }), saveDay('2026-12-22', { energy: 2 })])
    expect(await getDay('2026-12-22')).toMatchObject({ mood: 3, good: 'Kaffee', energy: 2 })
  })
  it('hält mehrere Stimmungen fest, die letzte gilt', async () => {
    const morning = new Date(2026, 11, 22, 9).getTime()
    const evening = new Date(2026, 11, 22, 18).getTime()
    await logMood('2026-12-22', 2, morning)
    await logMood('2026-12-22', 4, evening)
    expect(await getDay('2026-12-22')).toMatchObject({ mood: 4, moods: [{ at: morning, level: 2 }, { at: evening, level: 4 }] })
  })
  it('ergänzt Felder, die es beim Speichern noch nicht gab', async () => {
    await db.days.put({ date: '2026-12-20', mood: 3 } as never)
    expect(await getDay('2026-12-20')).toMatchObject({ mood: 3, moods: [], did: [], feelings: [] })
  })
  it('lässt sich löschen und wiederherstellen', async () => {
    await saveDay('2026-12-22', { mood: 5 })
    const removed = await removeDay('2026-12-22')
    expect((await getDay('2026-12-22')).mood).toBeNull()
    await restoreDay(removed!)
    expect((await getDay('2026-12-22')).mood).toBe(5)
  })
})

describe('Einträge', () => {
  it('speichert nichts Leeres und räumt geleerte Einträge weg', async () => {
    const draft = draftEntry('free', { prompt: 'Was war schön?' })
    await putEntry(draft)
    expect(await db.entries.count()).toBe(0)
    await putEntry({ ...draft, text: 'Der See' })
    expect(await db.entries.count()).toBe(1)
    await putEntry({ ...draft, text: '  ' })
    expect(await db.entries.count()).toBe(0)
  })
  it('macht Löschen rückgängig', async () => {
    const e = draftEntry('learning', { topic: 'Mathe', text: 'Ableitungen' })
    await putEntry(e)
    const removed = await removeEntry(e.id)
    expect(await getEntry(e.id)).toBeUndefined()
    await restoreEntry(removed!)
    expect(await getEntry(e.id)).toMatchObject({ topic: 'Mathe' })
  })
  it('zählt sehr kurze Übungen nicht', async () => {
    await logSession('breath', 'box', 5)
    await logSession('breath', 'box', 60)
    expect(await db.sessions.count()).toBe(1)
  })
  it('merkt sich eine Rückmeldung auch bei kurzen Übungen', async () => {
    await logSession('grounding', '54321', 5, 'lighter')
    expect((await db.sessions.toArray())[0]).toMatchObject({ ref: '54321', effect: 'lighter' })
  })
})

describe('Sicherung', () => {
  it('stellt nach dem Löschen alles wieder her', async () => {
    await saveDay('2026-12-22', { mood: 4, moods: [{ at: 1, level: 4 }], did: ['Musik hören'], sleepHours: 7.5, story: 'Guter Tag' })
    addHelp('Kurz rausgehen')
    await putEntry(draftEntry('parked', { text: 'Steuer', when: 'evening' }))
    await putEntry(draftEntry('gratitude', { items: ['Kaffee', '', ''] }))
    await putEntry(draftEntry('thought', { thought: 'Ich schaffe das nicht' }))
    await logSession('audio', 'bodyscan', 300, 'lighter')
    const before = await exportBackup()
    await eraseEverything()
    expect((await exportBackup()).days).toEqual([])
    expect(await importBackup(JSON.stringify(before))).toEqual({ days: 1, entries: 3 })
    const after = await exportBackup()
    expect(after.days).toEqual(before.days)
    expect(after.entries).toEqual(before.entries)
    expect(after.sessions).toEqual(before.sessions)
    expect(getSettings().helps).toEqual(['Kurz rausgehen'])
  })
  it('führt die eigene Liste zusammen, ohne Doppeltes', async () => {
    addHelp('Kurz rausgehen')
    addHelp('Musik hören')
    const old = await json()
    setSettings({ helps: ['Musik hören', 'Backen'] })
    await importBackup(old)
    expect(getSettings().helps).toEqual(['Musik hören', 'Backen', 'Kurz rausgehen'])
  })
  it('behält die neuere Fassung', async () => {
    await saveDay('2026-12-22', { story: 'alt' })
    const old = await json()
    await new Promise((r) => setTimeout(r, 5))
    await saveDay('2026-12-22', { story: 'neu' })
    await importBackup(old)
    expect((await getDay('2026-12-22')).story).toBe('neu')
  })
  it('nimmt ältere Sicherungen mit fehlenden Feldern an', async () => {
    await importBackup(JSON.stringify({ app: 't-mental', version: 1, days: [{ date: '2026-12-01', mood: 3, updatedAt: 1 }], entries: [], sessions: [] }))
    expect(await getDay('2026-12-01')).toMatchObject({ mood: 3, feelings: [], story: '' })
  })
  it.each([
    ['kein JSON', 'hallo'],
    ['fremde Datei', '{"app":"andere"}'],
    ['null', 'null'],
    ['neuere Version', '{"app":"t-mental","version":2}'],
    ['fehlende Listen', '{"app":"t-mental","version":1}'],
    ['unmögliche Stimmung', '{"app":"t-mental","version":1,"days":[{"date":"2026-12-02","mood":3,"updatedAt":1},{"date":"2026-12-01","mood":9,"updatedAt":1}],"entries":[],"sessions":[]}'],
    ['unmöglicher Moment', '{"app":"t-mental","version":1,"days":[{"date":"2026-12-01","mood":3,"moods":[{"at":"früh","level":3}],"updatedAt":1}],"entries":[],"sessions":[]}'],
    ['unbekannte Rückmeldung', '{"app":"t-mental","version":1,"days":[],"entries":[],"sessions":[{"id":"a","kind":"breath","ref":"box","date":"2026-12-01","startedAt":1,"seconds":60,"effect":"super"}]}'],
    ['kaputter Eintrag', '{"app":"t-mental","version":1,"days":[],"entries":[{"id":"a","date":"2026-12-01","kind":"free","text":5,"createdAt":1,"updatedAt":1}],"sessions":[]}'],
  ])('lehnt ab, ohne etwas zu ändern: %s', async (_, bad) => {
    await saveDay('2026-12-22', { mood: 4 })
    await expect(importBackup(bad)).rejects.toBeInstanceOf(BackupError)
    expect(await db.days.count()).toBe(1)
    expect(await db.entries.count()).toBe(0)
  })
  it('schreibt einen lesbaren Text', async () => {
    await saveDay('2026-12-22', { mood: 4, energy: 3, influences: ['sport'], story: 'Guter Tag', sleepHours: 7.5 })
    await putEntry(draftEntry('learning', { topic: 'Mathe', text: 'Ableitungen', open: 'Kettenregel?' }, '2026-12-22'))
    const text = await exportText()
    expect(text).toContain('Dienstag, 22. Dezember 2026')
    expect(text).toContain('Stimmung: Gut, Energie: Okay')
    expect(text).toContain('Schlaf: 7,5 Stunden')
    expect(text).toContain('Noch offen: Kettenregel?')
  })
})

describe('Was mir guttut', () => {
  it('nimmt nichts Leeres und nichts doppelt', () => {
    addHelp('  Musik hören ')
    addHelp('musik hören')
    addHelp('   ')
    expect(getSettings().helps).toEqual(['Musik hören'])
  })
})

describe('Stimme der Audios', () => {
  it('ist ohne Angabe oder bei Unbekanntem Otto und bleibt sonst wie gewählt', () => {
    expect(cleanSettings(null).voice).toBe('otto')
    expect(cleanSettings({ voice: 'robert' }).voice).toBe('otto')
    expect(cleanSettings({ voice: 'lana' }).voice).toBe('lana')
  })
})
