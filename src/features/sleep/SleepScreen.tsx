import { useState } from 'react'
import { setSoundTimer, startSound, stopSound, useSound } from '../../audio/soundscape'
import { SLEEP_LABELS } from '../../content/feelings'
import { GUIDED } from '../../content/guided'
import { SOUND_TIMERS, SOUNDS } from '../../content/sounds'
import { useDays } from '../../data/hooks'
import type { Day } from '../../data/types'
import { Icon } from '../../design/icons'
import { art } from '../../design/scenes'
import { addDays, formatLongDay, WEEKDAYS, weekday } from '../../lib/dates'
import { openModal } from '../../nav/nav'
import { Segmented } from '../../ui/controls'
import { useToday } from '../../ui/hooks'
import { Card, Group, Pill, Pills, Row, Section } from '../../ui/list'
import { Screen } from '../../ui/Screen'
import { ExercisePill } from '../practice/PracticeScreen'
import { formatHours } from '../today/SleepSheet'
import s from './sleep.module.css'

const TIMERS = SOUND_TIMERS.map((m) => ({ value: m, label: m === null ? '∞' : `${m} Min.` }))
const SCALE_HOURS = 12

function Nights({ today, days }: { today: string; days: Day[] }) {
  const byDate = new Map(days.map((d) => [d.date, d]))
  const nights = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  return (
    <Card className={s.nights}>
      <h2>Stunden Schlaf, letzte 7 Nächte</h2>
      <div className={s.bars}>
        {nights.map((date) => {
          const day = byDate.get(date)
          const hours = day?.sleepHours ?? null
          const quality = day?.sleepQuality ? `, ${SLEEP_LABELS[day.sleepQuality - 1]}` : ''
          return (
            <div key={date} className={s.night}>
              <button type="button" aria-label={`${formatLongDay(date)}: ${hours === null ? 'nicht eingetragen' : formatHours(hours) + quality}`} onClick={() => openModal({ name: 'sleepLog', date })}>
                {hours !== null && String(hours).replace('.', ',')}
                <i data-empty={hours === null || undefined} style={{ height: `${(Math.min(hours ?? 0, SCALE_HOURS) / SCALE_HOURS) * 108}px` }} />
              </button>
              <span aria-hidden="true">{WEEKDAYS[weekday(date)]}</span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export function SleepScreen() {
  const today = useToday()
  const days = useDays()
  const { kind, endsAt } = useSound()
  const [minutes, setMinutes] = useState<number | null>(30)
  const slept = days?.find((d) => d.date === today)?.sleepHours ?? null

  return (
    <Screen scene="sleep" hero="l" title="Schlaf" subtitle="Langsam runterkommen">
      <Section title="Klänge">
        <div className={s.sounds}>
          {SOUNDS.map((x) => {
            const on = kind === x.id
            const image = art(`sound-${x.id}`)
            return (
              <button key={x.id} type="button" className={s.sound} aria-pressed={on} onClick={() => (on ? stopSound() : startSound(x.id, minutes))}>
                {image && <img src={image} alt="" loading="lazy" decoding="async" draggable={false} />}
                <i><Icon name={on ? 'pause' : 'play'} size={20} /></i>
                <span>
                  <strong>{x.name}</strong>
                  <small>{x.hint}</small>
                </span>
              </button>
            )
          })}
        </div>
        <Segmented
          warm
          label="Klang endet nach"
          options={TIMERS}
          value={kind && endsAt === null ? null : minutes}
          onChange={(m) => {
            setMinutes(m)
            setSoundTimer(m)
          }}
        />
      </Section>

      <Section title="Zum Einschlafen">
        <Pills>
          {GUIDED.filter((g) => g.place === 'sleep').map((g) => (
            <ExercisePill key={g.id} exercise={{ kind: 'audio', id: g.id }} />
          ))}
          <ExercisePill exercise={{ kind: 'breath', id: '478' }} />
          <Pill icon="edit" image={art('card-park')} title="Gedanken parken" detail="Aufschreiben und bis morgen vergessen" onClick={() => openModal({ name: 'compose', kind: 'parked' })} />
        </Pills>
      </Section>

      <Section title="Wie du schläfst">
        <Group>
          <Row icon="moon" title={slept === null ? 'Letzte Nacht eintragen' : 'Letzte Nacht'} trail={slept === null ? undefined : formatHours(slept)} onClick={() => openModal({ name: 'sleepLog', date: today })} />
        </Group>
        {days && <Nights today={today} days={days} />}
      </Section>
    </Screen>
  )
}
