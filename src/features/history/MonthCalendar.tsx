import { useState, type CSSProperties } from 'react'
import { moodLabel } from '../../content/feelings'
import type { Day } from '../../data/types'
import { MoodGlyph } from '../../design/MoodGlyph'
import { addMonths, formatLongDay, formatMonth, monthGrid, monthOf, WEEKDAYS } from '../../lib/dates'
import { push } from '../../nav/nav'
import { IconButton } from '../../ui/controls'
import { Card } from '../../ui/list'
import s from './history.module.css'

export function MonthCalendar({ today, days, written }: { today: string; days: Day[]; written: ReadonlySet<string> }) {
  const [month, setMonth] = useState(monthOf(today))
  const byDate = new Map(days.map((d) => [d.date, d]))
  return (
    <Card>
      <div className={s.calendarHead}>
        <IconButton icon="back" size={20} label="Vorheriger Monat" onClick={() => setMonth(addMonths(month, -1))} />
        <h2 aria-live="polite">{formatMonth(month)}</h2>
        <IconButton icon="forward" size={20} label="Nächster Monat" disabled={month >= monthOf(today)} onClick={() => setMonth(addMonths(month, 1))} />
      </div>
      <div className={s.calendar}>
        {WEEKDAYS.map((w) => (
          <span key={w} aria-hidden="true">{w}</span>
        ))}
        {monthGrid(month).map((date, i) => {
          if (!date) return <span key={`leer-${i}`} />
          const mood = byDate.get(date)?.mood ?? null
          return (
            <button
              key={date}
              type="button"
              disabled={date > today}
              aria-current={date === today ? 'date' : undefined}
              data-text={written.has(date) || undefined}
              aria-label={`${formatLongDay(date)}, ${mood ? moodLabel(mood) : 'keine Stimmung'}${written.has(date) ? ', mit Eintrag' : ''}`}
              style={mood ? ({ '--cell': `var(--mood-${mood})`, '--cell-on': `var(--mood-on-${mood})` } as CSSProperties) : undefined}
              onClick={() => push({ name: 'day', date })}
            >
              <span>
                {Number(date.slice(8))}
                {mood && <MoodGlyph level={mood} size={14} line />}
              </span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
