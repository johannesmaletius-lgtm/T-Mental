import { moodLabel } from '../content/feelings'
import type { MoodMoment } from '../data/types'
import { MoodGlyph } from '../design/MoodGlyph'
import { formatTime } from '../lib/dates'
import s from './MoodTrace.module.css'

/** Wie sich die Stimmung über einen Tag verändert hat, von früh nach spät. */
export function MoodTrace({ moods }: { moods: MoodMoment[] }) {
  return (
    <ol className={s.trace} aria-label="Im Lauf des Tages" data-scroll-x>
      {moods.map((m) => (
        <li key={m.at}>
          <MoodGlyph level={m.level} size={28} />
          <span className="sr-only">{moodLabel(m.level)}, </span>
          <small>{formatTime(m.at)}</small>
        </li>
      ))}
    </ol>
  )
}
