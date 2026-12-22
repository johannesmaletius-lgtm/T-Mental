import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// Node hat keinen localStorage. Ein einfacher Ersatz genügt.
const box = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => box.get(k) ?? null,
  setItem: (k: string, v: string) => void box.set(k, v),
  removeItem: (k: string) => void box.delete(k),
  key: (i: number) => [...box.keys()][i] ?? null,
  get length() {
    return box.size
  },
})
const { eraseEverything } = await import('./backup')
const { getDay, saveDay } = await import('./days')
const { draftEntry, getEntry } = await import('./entries')
const { commit, recoverPending, stash } = await import('./pending')

beforeEach(async () => {
  await eraseEverything()
  box.clear()
})

describe('Ungespeichertes', () => {
  it('kommt nach einem Absturz beim nächsten Start zurück', async () => {
    const entry = draftEntry('free', { text: 'Letzter Satz' })
    stash({ type: 'entry', entry })
    stash({ type: 'day', date: '2026-12-22', patch: { story: 'Halber Ta' } })
    await saveDay('2026-12-22', { mood: 4 })
    await recoverPending()
    expect(await getEntry(entry.id)).toMatchObject({ text: 'Letzter Satz' })
    expect(await getDay('2026-12-22')).toMatchObject({ story: 'Halber Ta', mood: 4 })
    expect(box.size).toBe(0)
  })
  it('wird nach dem Speichern aufgeräumt, Neueres bleibt aber liegen', async () => {
    const entry = draftEntry('free', { text: 'a' })
    stash({ type: 'entry', entry })
    await commit({ type: 'entry', entry })
    expect(box.size).toBe(0)
    stash({ type: 'entry', entry: { ...entry, text: 'ab' } })
    await commit({ type: 'entry', entry })
    expect(box.size).toBe(1)
  })
  it('übersteht Unlesbares', async () => {
    box.set('t-mental:pending:entry:x', '{kaputt')
    await recoverPending()
    expect(box.size).toBe(0)
  })
  it('verschwindet mit „Alles löschen“', async () => {
    stash({ type: 'day', date: '2026-12-22', patch: { note: 'geheim' } })
    await eraseEverything()
    expect([...box.values()].join()).not.toContain('geheim')
  })
})
