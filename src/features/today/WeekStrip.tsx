import type { Day } from '../../data/types'
import { moodLabel } from '../../content/feelings'
import { MoodGlyph } from '../../design/MoodGlyph'
import { formatLongDay, WEEKDAYS, weekOf } from '../../lib/dates'
import { push } from '../../nav/nav'
import s from './today.module.css'

export function WeekStrip({ today, days }: { today: string; days: Day[] }) {
  const moods = new Map(days.map((d) => [d.date, d.mood]))
  return (
    <div className={s.week}>
      {weekOf(today).map((date, i) => {
        const mood = moods.get(date) ?? null
        return (
          <button
            key={date}
            type="button"
            disabled={date > today}
            aria-current={date === today ? 'date' : undefined}
            aria-label={`${formatLongDay(date)}, ${mood ? moodLabel(mood) : 'keine Stimmung'}`}
            onClick={() => push({ name: 'day', date })}
          >
            <span>{WEEKDAYS[i]}</span>
            <MoodGlyph level={mood} size={34} />
          </button>
        )
      })}
    </div>
  )
}
