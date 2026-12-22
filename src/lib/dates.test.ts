import { describe, expect, it } from 'vitest'
import { addDays, addMonths, dayKey, daysBetween, formatClock, formatDay, formatMonth, formatShort, monthGrid, weekOf } from './dates'

describe('dayKey', () => {
  it('zählt 00:30 noch zum Vortag', () => expect(dayKey(new Date(2026, 11, 23, 0, 30))).toBe('2026-12-22'))
  it('zählt 03:59 noch zum Vortag', () => expect(dayKey(new Date(2026, 11, 23, 3, 59))).toBe('2026-12-22'))
  it('beginnt um 04:00 einen neuen Tag', () => expect(dayKey(new Date(2026, 11, 23, 4, 0))).toBe('2026-12-23'))
  it('geht an Neujahr ins alte Jahr zurück', () => expect(dayKey(new Date(2027, 0, 1, 1, 0))).toBe('2026-12-31'))
  it('nutzt Ortszeit am späten Abend', () => expect(dayKey(new Date(2026, 6, 1, 23, 59))).toBe('2026-07-01'))
})

describe('Rechnen mit Tagen', () => {
  it('überspringt bei der Zeitumstellung keinen Tag', () => {
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
  })
  it('beginnt die Woche am Montag', () => {
    expect(weekOf('2026-12-27')[0]).toBe('2026-12-21')
    expect(weekOf('2026-12-21')).toEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'])
  })
  it('füllt den Kalender bis zum ersten Wochentag auf', () => {
    const grid = monthGrid('2026-12')
    expect(grid[0]).toBeNull()
    expect(grid[1]).toBe('2026-12-01')
    expect(grid.at(-1)).toBe('2026-12-31')
    expect(monthGrid('2028-02').at(-1)).toBe('2028-02-29')
  })
  it('wechselt Monate über das Jahr hinweg', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
  })
})

describe('Beschriftung', () => {
  it('sagt Heute und Gestern', () => {
    expect(formatDay('2026-12-22', '2026-12-22')).toBe('Heute')
    expect(formatDay('2026-12-21', '2026-12-22')).toBe('Gestern')
    expect(formatDay('2026-12-18', '2026-12-22')).toBe('Freitag, 18. Dezember')
    expect(formatDay('2025-12-18', '2026-12-22')).toBe('18. Dezember 2025')
  })
  it('formatiert Monat, Kurzdatum und Uhr', () => {
    expect(formatMonth('2026-12')).toBe('Dezember 2026')
    expect(formatShort('2026-12-01')).toBe('1.12.')
    expect(formatClock(75)).toBe('1:15')
    expect(formatClock(-3)).toBe('0:00')
  })
})
