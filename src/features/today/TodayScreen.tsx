import { AnimatePresence, motion } from 'motion/react'
import { ENTRY_KINDS } from '../../content/entries'
import { exerciseInfo } from '../../content/exercises'
import { labelOf } from '../../content/feelings'
import { helpsFor } from '../../content/helps'
import { logMood, saveDay } from '../../data/days'
import { emptyDay } from '../../data/defaults'
import { useDays, useEntries, useSessions } from '../../data/hooks'
import { useSettings } from '../../data/settings'
import type { Day, EntryKind } from '../../data/types'
import { Icon } from '../../design/icons'
import { motionTokens } from '../../design/motion'
import { addDays, formatLongDay, formatTime } from '../../lib/dates'
import { experience } from '../../lib/effects'
import { openLearnings } from '../../lib/feed'
import { ASK_AGAIN_MS, isDue } from '../../lib/moods'
import { recommend } from '../../lib/recommend'
import { openModal, push } from '../../nav/nav'
import { Button, IconButton, MoodPicker, tick } from '../../ui/controls'
import { useNow, useToday } from '../../ui/hooks'
import { Card, Group, Pill, Row, Section } from '../../ui/list'
import { MoodTrace } from '../../ui/MoodTrace'
import { Screen } from '../../ui/Screen'
import s from './today.module.css'
import { WeekStrip } from './WeekStrip'

const EVENING = 17
const QUICK: { kind: EntryKind; label: string }[] = [
  { kind: 'learning', label: 'Gelernt' },
  { kind: 'free', label: 'Schreiben' },
  { kind: 'gratitude', label: 'Dankbar' },
]

function greeting(hour: number) {
  if (hour < 4) return 'Noch wach'
  if (hour < 11) return 'Guten Morgen'
  if (hour < EVENING) return 'Hallo'
  return 'Guten Abend'
}

/** Ab hier zeigt „Heute“ weniger Aufgaben und mehr Hilfe. */
const isHeavy = (day: Day) => day.mood !== null && day.mood <= 2

function MoodCard({ day, now }: { day: Day; now: number }) {
  const last = day.moods.at(-1)
  const again = last !== undefined && now - last.at >= ASK_AGAIN_MS
  const details = [...day.feelings, ...day.influences].map(labelOf)
  return (
    <Card className={s.mood}>
      <div>
        <h2>{again ? 'Und wie geht’s dir jetzt?' : 'Wie geht’s dir heute?'}</h2>
        {again && <p>Zuletzt um {formatTime(last.at)} Uhr. Tipp einfach noch einmal.</p>}
      </div>
      <MoodPicker value={day.mood} onChange={(mood) => void logMood(day.date, mood)} />
      <AnimatePresence initial={false}>
        {day.mood && (
          <motion.div className={s.more} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={motionTokens.soft}>
            {isHeavy(day) && <p className={s.gentle}>Solche Tage gibt es. Du musst jetzt nichts schaffen.</p>}
            {day.moods.length > 1 && <div className={s.trace}><MoodTrace moods={day.moods} /></div>}
            <button type="button" className={s.details} onClick={() => openModal({ name: 'checkin', date: day.date })}>
              <span>{details.length ? details.join(', ') : 'Magst du mehr dazu sagen?'}</span>
              <Icon name="forward" size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

/** An schweren Tagen: ein paar kleine Dinge von der eigenen Liste */
function HelpsCard({ day }: { day: Day }) {
  const { helps } = useSettings()
  const edit = () => openModal({ name: 'helps' })
  if (!helps.length) {
    return (
      <Group>
        <Row icon="sprout" title="Was hilft dir, wenn es schwer ist?" detail="Leg dir eine kleine Liste an" onClick={edit} />
      </Group>
    )
  }
  const shown = [...new Set([...helpsFor(day.date, helps), ...day.did])]
  return (
    <Section title="Was dir guttut" action={<Button variant="plain" onClick={edit}>Ändern</Button>}>
      <Card className={s.helps}>
        <p>Eins davon reicht.</p>
        {shown.map((text) => {
          const done = day.did.includes(text)
          return (
            <button
              key={text}
              type="button"
              aria-pressed={done}
              onClick={() => {
                tick()
                void saveDay(day.date, { did: done ? day.did.filter((d) => d !== text) : [...day.did, text] })
              }}
            >
              <span>{done && <Icon name="check" size={18} />}</span>
              {text}
            </button>
          )
        })}
      </Card>
    </Section>
  )
}

function ClosingCard({ day, hour }: { day: Day; hour: number }) {
  const closed = day.closedAt !== null
  return (
    <button type="button" className={s.closing} data-evening={(!closed && (hour >= EVENING || hour < 4)) || undefined} onClick={() => openModal({ name: 'closeDay', date: day.date })}>
      <span>
        <strong>{closed ? 'Dein Tag' : 'Wie war dein Tag?'}</strong>
        {closed ? <p>{day.story || day.good || 'Festgehalten. Tippe, um etwas zu ergänzen.'}</p> : <small>Kurz zusammenfassen, in wenigen Schritten</small>}
      </span>
      <i><Icon name="forward" size={20} /></i>
    </button>
  )
}

export function TodayScreen() {
  const today = useToday()
  const { name } = useSettings()
  const days = useDays()
  const entries = useEntries()
  const sessions = useSessions()
  const now = useNow()
  const hour = new Date(now).getHours()
  const day = days?.find((d) => d.date === today) ?? emptyDay(today)
  const yesterday = addDays(today, -1)
  const planned = days?.find((d) => d.date === yesterday)?.tomorrow.trim()
  const parked = entries?.filter((e) => e.kind === 'parked' && e.date === yesterday && isDue(e.when, hour)) ?? []
  const open = openLearnings(entries ?? []).slice(0, 2)
  const tip = recommend(day, hour, experience(sessions ?? []))
  const exercise = exerciseInfo(tip.exercise)

  return (
    <Screen
      tab="today"
      title="Heute"
      headline={name ? `${greeting(hour)}, ${name}` : 'Raum für dich.'}
      scene={hour >= EVENING || hour < 4 ? 'home-evening' : 'home'}
      hero="l"
      subtitle={formatLongDay(today)}
      actions={<IconButton icon="settings" label="Einstellungen" onClick={() => push({ name: 'settings' })} />}
    >
      {days && entries && sessions && (
        <>
          <div className={s.now}>
            <MoodCard day={day} now={now} />
            {isHeavy(day) && <HelpsCard day={day} />}
            <ClosingCard day={day} hour={hour} />
            <WeekStrip today={today} days={days} />
          </div>

          {hour >= 4 && hour < 14 && day.sleepHours === null && (
            <Group>
              <Row icon="moon" title="Wie hast du geschlafen?" onClick={() => openModal({ name: 'sleepLog', date: today })} />
            </Group>
          )}

          {(planned || parked.length > 0) && (
            <Section title="Von gestern">
              <Group>
                {planned && <Row icon="forward" title={planned} detail="Für heute mitgenommen" onClick={() => push({ name: 'day', date: yesterday })} />}
                {parked.map((e) => e.kind === 'parked' && <Row key={e.id} icon="moon" title={e.text} detail="Geparkt" onClick={() => push({ name: 'entry', id: e.id })} />)}
              </Group>
            </Section>
          )}

          <Section title="Festhalten">
            <div className={s.quick}>
              {QUICK.map((q) => (
                <button key={q.kind} type="button" onClick={() => openModal({ name: 'compose', kind: q.kind })}>
                  <Icon name={ENTRY_KINDS[q.kind].icon} />
                  {q.label}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Passt gerade">
            <Pill icon={exercise.icon} image={exercise.image} title={exercise.title} detail={tip.reason} trail={exercise.length} onClick={exercise.open} />
          </Section>

          {open.length > 0 && (
            <Section title="Noch offen">
              <Group>
                {open.map((e) => (
                  <Row key={e.id} icon="learn" title={e.open} detail={e.topic || undefined} onClick={() => push({ name: 'entry', id: e.id })} />
                ))}
              </Group>
            </Section>
          )}
        </>
      )}
    </Screen>
  )
}
