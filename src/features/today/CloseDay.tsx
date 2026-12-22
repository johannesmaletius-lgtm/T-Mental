import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { exerciseInfo } from '../../content/exercises'
import { getDay, saveDay } from '../../data/days'
import { draftEntry } from '../../data/entries'
import { useDay, useEntriesOn, useOnce } from '../../data/hooks'
import type { Day, DayKey, LearningEntry } from '../../data/types'
import { motionTokens } from '../../design/motion'
import { dayKey, formatDay } from '../../lib/dates'
import { isEmptyEntry } from '../../lib/feed'
import { closeModal, type ModalItem } from '../../nav/nav'
import { Button, Field, MoodPicker, Scale, TextArea } from '../../ui/controls'
import { useAutosave } from '../../ui/hooks'
import { Group, Row } from '../../ui/list'
import { Sheet, useSheetScene } from '../../ui/Sheet'
import { Steps } from '../../ui/Steps'
import { LearningFields } from '../journal/EntryForm'
import s from './today.module.css'

function Finished({ onClose }: { onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useSheetScene('done')
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  const next = exerciseInfo({ kind: 'audio', id: 'letgo' })
  return (
    <motion.div className={s.done} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={motionTokens.step}>
      <h3 ref={heading} tabIndex={-1}>Festgehalten.</h3>
      <p>Der Tag darf jetzt zu Ende sein. Du findest ihn jederzeit im Tagebuch.</p>
      <div style={{ width: '100%', textAlign: 'start' }}>
        <Group>
          <Row icon={next.icon} title={next.title} detail={next.hint} trail={next.length} onClick={() => { onClose(); next.open() }} />
        </Group>
      </div>
      <Button onClick={onClose}>Fertig</Button>
    </motion.div>
  )
}

function Flow({ start, learned, onClose }: { start: Day; learned: LearningEntry | null; onClose: () => void }) {
  const { date } = start
  const day = useDay(date) ?? start
  const [finished, setFinished] = useState(false)
  const isToday = date === dayKey()
  const texts = useAutosave({ story: start.story, good: start.good, tomorrow: start.tomorrow }, (patch) => ({ type: 'day', date, patch }))
  const learning = useAutosave<LearningEntry>(learned ?? draftEntry('learning', {}, date), (entry) => ({ type: 'entry', entry }))
  const { story, good, tomorrow } = texts.value

  async function finish() {
    await Promise.all([texts.flush(), learning.flush()])
    await saveDay(date, { closedAt: start.closedAt ?? Date.now() })
    setFinished(true)
  }

  if (finished) return <Finished onClose={onClose} />
  return (
    <Steps
      finish="Tag abschließen"
      onFinish={() => void finish()}
      steps={[
        {
          id: 'mood',
          title: isToday ? 'Wie war dein Tag?' : 'Wie war der Tag?',
          hint: 'Im Großen und Ganzen',
          filled: day.mood !== null,
          content: (
            <>
              <MoodPicker value={day.mood} onChange={(mood) => void saveDay(date, { mood })} />
              <Field label="Und deine Energie?">
                <Scale label="Energie" value={day.energy} onChange={(energy) => void saveDay(date, { energy })} />
              </Field>
            </>
          ),
        },
        {
          id: 'story',
          title: 'Was ist passiert?',
          hint: 'Stichworte reichen völlig.',
          filled: Boolean(story.trim()),
          content: <TextArea label="Was ist passiert?" hideLabel bare rows={7} value={story} onChange={(v) => texts.change({ story: v })} placeholder="Erzähl einfach drauflos …" />,
        },
        {
          id: 'good',
          title: 'Was war gut?',
          hint: 'Auch Kleines zählt.',
          filled: Boolean(good.trim()),
          content: <TextArea label="Was war gut?" hideLabel bare rows={5} value={good} onChange={(v) => texts.change({ good: v })} placeholder="Zum Beispiel ein gutes Gespräch …" />,
        },
        {
          id: 'learned',
          title: 'Hast du etwas gelernt?',
          hint: 'In der Schule, bei der Arbeit oder über dich selbst.',
          filled: !isEmptyEntry(learning.value),
          content: <LearningFields value={learning.value} change={learning.change} />,
        },
        {
          id: 'tomorrow',
          title: isToday ? 'Was nimmst du mit in morgen?' : 'Was hast du mitgenommen?',
          hint: 'Das zeigt dir die App am nächsten Tag noch einmal.',
          filled: Boolean(tomorrow.trim()),
          content: <TextArea label="Was nimmst du mit?" hideLabel bare rows={4} value={tomorrow} onChange={(v) => texts.change({ tomorrow: v })} placeholder="Eine Sache genügt …" />,
        },
      ]}
    />
  )
}

export function CloseDaySheet({ item, date }: { item: ModalItem; date: DayKey }) {
  const day = useOnce(() => getDay(date))
  const entries = useEntriesOn(date)
  // Der Stand beim Öffnen zählt. Was währenddessen gespeichert wird, soll die Felder nicht zurücksetzen.
  const learned = useRef<LearningEntry | null>(undefined)
  if (entries && learned.current === undefined) learned.current = entries.findLast((e): e is LearningEntry => e.kind === 'learning') ?? null
  return (
    <Sheet item={item} size="full" title={formatDay(date)} scene="close-day" hero="m">
      {day && learned.current !== undefined && <Flow start={day} learned={learned.current} onClose={() => closeModal(item.key)} />}
    </Sheet>
  )
}
