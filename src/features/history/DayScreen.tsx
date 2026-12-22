import { sessionTitle } from '../../content/exercises'
import { ENERGY_LABELS, labelOf, moodLabel, SLEEP_LABELS } from '../../content/feelings'
import { removeDay, restoreDay } from '../../data/days'
import { useDay, useEntriesOn, useSessionsOn } from '../../data/hooks'
import type { DayKey } from '../../data/types'
import { MoodGlyph } from '../../design/MoodGlyph'
import { formatDay, formatLongDay, formatMinutes } from '../../lib/dates'
import { dayTexts } from '../../lib/feed'
import { openModal, toast } from '../../nav/nav'
import { Button, IconButton } from '../../ui/controls'
import { useToday } from '../../ui/hooks'
import { Card, Group, Row, Section } from '../../ui/list'
import { MoodTrace } from '../../ui/MoodTrace'
import { Screen } from '../../ui/Screen'
import { FeedRow } from '../journal/FeedRow'
import { formatHours } from '../today/SleepSheet'
import s from './history.module.css'

export function DayScreen({ date }: { date: DayKey }) {
  const today = useToday()
  const day = useDay(date)
  const entries = useEntriesOn(date)
  const sessions = useSessionsOn(date)
  const title = formatDay(date, today)
  const long = formatLongDay(date)

  async function remove() {
    const removed = await removeDay(date)
    if (removed) toast('Tag gelöscht', { label: 'Rückgängig', run: () => void restoreDay(removed) })
  }
  const details = day && [day.energy && `Energie: ${ENERGY_LABELS[day.energy - 1]}`, [...day.feelings, ...day.influences].map(labelOf).join(', ')].filter(Boolean).join('. ')
  const texts = day && ([['Mein Tag', day.story], ['Gut war', day.good], ['Mitgenommen', day.tomorrow], ['Notiz', day.note], ['Gutgetan', day.did.join(', ')]] as const).filter(([, t]) => t.trim())

  return (
    <Screen scene="day" hero="m" title={title} subtitle={long === title ? undefined : long} actions={day && day.updatedAt > 0 && <IconButton icon="trash" label="Tag löschen" onClick={() => void remove()} />}>
      {day && texts && (
        <>
          <Group>
            <Row
              lead={<MoodGlyph level={day.mood} />}
              title={day.mood ? moodLabel(day.mood) : 'Stimmung eintragen'}
              detail={details}
              onClick={() => openModal({ name: 'checkin', date })}
            />
            <Row
              icon="moon"
              title={day.sleepHours === null ? 'Schlaf eintragen' : formatHours(day.sleepHours)}
              detail={day.sleepHours === null ? undefined : `Schlaf${day.sleepQuality ? `: ${SLEEP_LABELS[day.sleepQuality - 1]}` : ''}`}
              onClick={() => openModal({ name: 'sleepLog', date })}
            />
          </Group>

          {day.moods.length > 1 && (
            <Section title="Im Lauf des Tages">
              <Card><MoodTrace moods={day.moods} /></Card>
            </Section>
          )}

          {texts.length > 0 && (
            <Card className={s.texts}>
              {texts.map(([label, text]) => (
                <div key={label}>
                  <h3>{label}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </Card>
          )}
          <Button variant="secondary" icon="edit" onClick={() => openModal({ name: 'closeDay', date })}>
            {dayTexts(day).length ? 'Bearbeiten' : 'Diesen Tag zusammenfassen'}
          </Button>

          {entries && entries.length > 0 && (
            <Section title="Einträge">
              <Group>
                {entries.map((entry) => (
                  <FeedRow key={entry.id} item={{ type: 'entry', entry }} />
                ))}
              </Group>
            </Section>
          )}
          {sessions && sessions.length > 0 && (
            <Section title="Geübt">
              <Group>
                {sessions.map((x) => (
                  <Row key={x.id} icon="practice" title={sessionTitle(x)} trail={formatMinutes(x.seconds)} />
                ))}
              </Group>
            </Section>
          )}
        </>
      )}
    </Screen>
  )
}
