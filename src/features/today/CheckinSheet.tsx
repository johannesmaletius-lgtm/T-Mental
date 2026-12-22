import { FEELINGS, INFLUENCES } from '../../content/feelings'
import { getDay, logMood, saveDay } from '../../data/days'
import { useDay, useOnce } from '../../data/hooks'
import type { Day, DayKey } from '../../data/types'
import { dayKey, formatDay } from '../../lib/dates'
import { closeModal, type ModalItem } from '../../nav/nav'
import { Button, Chips, Field, MoodPicker, Scale, TextArea } from '../../ui/controls'
import { useAutosave } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import s from './today.module.css'

function Note({ day }: { day: Day }) {
  const { value, change } = useAutosave({ note: day.note }, (patch) => ({ type: 'day', date: day.date, patch }))
  return <TextArea label="Notiz" value={value.note} onChange={(note) => change({ note })} placeholder="Ein Satz reicht" rows={2} />
}

export function CheckinSheet({ item, date }: { item: ModalItem; date: DayKey }) {
  const day = useDay(date)
  const loaded = useOnce(() => getDay(date))
  // Schweres zuerst, wenn der Tag schwer ist
  const heavyFirst = day?.mood != null && day.mood <= 2
  const feelings = heavyFirst ? [...FEELINGS].sort((a, b) => Number(b.tone === 'heavy') - Number(a.tone === 'heavy')) : FEELINGS
  return (
    <Sheet item={item} title={formatDay(date)} scene="mood" hero="m" end={<Button variant="plain" onClick={() => closeModal(item.key)}>Fertig</Button>}>
      {day && loaded && (
        <div className={s.form}>
          <div className={s.intro}>
            <h3>{date === dayKey() ? 'Wie fühlst du dich gerade?' : 'Wie ging es dir?'}</h3>
            <p>Alles darf da sein.</p>
          </div>
          <MoodPicker value={day.mood} onChange={(mood) => void (date === dayKey() ? logMood(date, mood) : saveDay(date, { mood }))} />
          <Field label="Energie">
            <Scale label="Energie" value={day.energy} onChange={(energy) => void saveDay(date, { energy })} />
          </Field>
          <Field label="Was ist gerade da?">
            <Chips label="Gefühle" options={feelings} value={day.feelings} onChange={(v) => void saveDay(date, { feelings: v })} />
          </Field>
          <Field label="Was spielt eine Rolle?">
            <Chips label="Einflüsse" options={INFLUENCES} value={day.influences} onChange={(v) => void saveDay(date, { influences: v })} />
          </Field>
          <Note day={loaded} />
        </div>
      )}
    </Sheet>
  )
}
