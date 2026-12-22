import { AnimatePresence, motion } from 'motion/react'
import { ENTRY_KINDS } from '../../content/entries'
import { exerciseInfo } from '../../content/exercises'
import { labelOf } from '../../content/feelings'
import { saveDay } from '../../data/days'
import { emptyDay } from '../../data/defaults'
import { useDays, useEntries } from '../../data/hooks'
import { useSettings } from '../../data/settings'
import type { Day, EntryKind } from '../../data/types'
import { Icon } from '../../design/icons'
import { motionTokens } from '../../design/motion'
import { addDays, formatLongDay } from '../../lib/dates'
import { openLearnings } from '../../lib/feed'
import { recommend } from '../../lib/recommend'
import { openModal, push } from '../../nav/nav'
import { IconButton, MoodPicker } from '../../ui/controls'
import { useToday } from '../../ui/hooks'
import { Card, Group, Pill, Row, Section } from '../../ui/list'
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

function MoodCard({ day }: { day: Day }) {
  const details = [...day.feelings, ...day.influences].map(labelOf)
  return (
    <Card className={s.mood}>
      <h2>Wie geht’s dir heute?</h2>
      <MoodPicker value={day.mood} onChange={(mood) => void saveDay(day.date, { mood })} />
      <AnimatePresence initial={false}>
        {day.mood && (
          <motion.div className={s.more} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={motionTokens.soft}>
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

function ClosingCard({ day, hour }: { day: Day; hour: number }) {
  const closed = day.closedAt !== null
  return (
    <button type="button" className={s.closing} data-evening={(!closed && (hour >= EVENING || hour < 4)) || undefined} onClick={() => openModal({ name: 'closeDay', date: day.date })}>
      <div>
        <strong>{closed ? 'Dein Tag' : 'Wie war dein Tag?'}</strong>
        <p>{closed ? day.story || day.good || 'Festgehalten. Tippe, um etwas zu ergänzen.' : 'Kurz zusammenfassen, in wenigen Schritten'}</p>
      </div>
      <i><Icon name="forward" size={20} /></i>
    </button>
  )
}

export function TodayScreen() {
  const today = useToday()
  const { name } = useSettings()
  const days = useDays()
  const entries = useEntries()
  const hour = new Date().getHours()
  const day = days?.find((d) => d.date === today) ?? emptyDay(today)
  const yesterday = addDays(today, -1)
  const planned = days?.find((d) => d.date === yesterday)?.tomorrow.trim()
  const parked = entries?.filter((e) => e.kind === 'parked' && e.date === yesterday) ?? []
  const open = openLearnings(entries ?? []).slice(0, 2)
  const tip = recommend(day, hour)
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
      {days && entries && (
        <>
          <MoodCard day={day} />
          <ClosingCard day={day} hour={hour} />
          <WeekStrip today={today} days={days} />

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
