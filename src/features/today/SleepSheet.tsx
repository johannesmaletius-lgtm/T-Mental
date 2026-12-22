import { SLEEP_LABELS } from '../../content/feelings'
import { getDay, saveDay } from '../../data/days'
import { useDay, useOnce } from '../../data/hooks'
import type { DayKey } from '../../data/types'
import { closeModal, type ModalItem } from '../../nav/nav'
import { Button, Field, Scale, Stepper } from '../../ui/controls'
import { Sheet } from '../../ui/Sheet'
import s from './today.module.css'

export const formatHours = (h: number) => `${String(h).replace('.', ',')} Std.`

export function SleepSheet({ item, date }: { item: ModalItem; date: DayKey }) {
  const before = useOnce(() => getDay(date))
  const day = useDay(date)
  const hours = day?.sleepHours ?? 7.5
  return (
    <Sheet item={item} size="auto" title="Wie hast du geschlafen?">
      {day && before && (
        <div className={s.form}>
          <Stepper label="Stunden" value={hours} text={formatHours(hours)} step={0.5} min={0} max={14} onChange={(sleepHours) => void saveDay(date, { sleepHours })} />
          <Field label="Wie war’s?">
            <Scale label="Schlafqualität" labels={SLEEP_LABELS} value={day.sleepQuality} onChange={(sleepQuality) => void saveDay(date, { sleepQuality })} />
          </Field>
          <Button
            wide
            onClick={async () => {
              await saveDay(date, { sleepHours: hours })
              closeModal(item.key)
            }}
          >
            Fertig
          </Button>
        </div>
      )}
    </Sheet>
  )
}
