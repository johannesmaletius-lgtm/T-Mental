import { motion } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { startSound, stopSound, useSound } from '../../audio/soundscape'
import type { NoiseKind } from '../../audio/noise'
import { SOUNDS } from '../../content/sounds'
import { logSession } from '../../data/sessions'
import type { Effect, SessionKind } from '../../data/types'
import { Icon, type IconName } from '../../design/icons'
import { motionTokens } from '../../design/motion'
import { closeModal, replaceModal, type ModalRoute } from '../../nav/nav'
import { Button, ChipRow, Field, Segmented } from '../../ui/controls'
import { Group, Row } from '../../ui/list'
import { useSheetScene } from '../../ui/Sheet'
import s from './practice.module.css'

/** Trägt die Übung beim Verlassen ein, zusammen mit der Rückmeldung aus `Finished`. */
export function useSessionLog(kind: SessionKind, ref: string, seconds: RefObject<number>): RefObject<Effect | null> {
  const effect = useRef<Effect | null>(null)
  useEffect(() => () => void logSession(kind, ref, seconds.current, effect.current).catch(() => {}), [kind, ref, seconds])
  return effect
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" className={s.big} aria-label={playing ? 'Pause' : 'Start'} onClick={onClick}>
      <Icon name={playing ? 'pause' : 'play'} size={30} />
    </button>
  )
}

const EFFECTS: { value: Effect | null; label: string }[] = [
  { value: 'lighter', label: 'Leichter' },
  { value: 'same', label: 'Gleich' },
  { value: 'heavier', label: 'Schwerer' },
]
const REPLIES: Record<Effect, string> = {
  lighter: 'Schön. Dann schlägt dir die App das öfter vor.',
  same: 'Auch das ist in Ordnung. Nicht jede Übung passt an jedem Tag.',
  heavier: 'Das kommt vor, und du hast nichts falsch gemacht. Vielleicht tut dir gerade etwas anderes gut:',
}

interface FinishedProps {
  title?: string
  text?: string
  /** Aus `useSessionLog`. Ohne ihn wird nicht nachgefragt, z. B. beim Einschlafen. */
  effect?: RefObject<Effect | null>
  /** Was die App anbietet, wenn es schwerer geworden ist */
  instead?: { icon: IconName; title: string; detail: string; route: ModalRoute }
}
const GROUNDING = { icon: 'hand', title: '5-4-3-2-1', detail: 'Mit allen Sinnen zurück ins Jetzt', route: { name: 'grounding' } } satisfies FinishedProps['instead']

export function Finished({ title = 'Geschafft.', text = 'Nimm dir einen Moment, bevor es weitergeht.', effect, instead = GROUNDING }: FinishedProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  const [chosen, setChosen] = useState<Effect | null>(null)
  useSheetScene('done')
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <motion.div className={s.player} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={motionTokens.step}>
      <div className={`${s.middle} ${s.low}`}>
        <h3 ref={heading} tabIndex={-1} className={s.phase}>{chosen === 'heavier' ? 'Gut, dass du das merkst.' : title}</h3>
        {!chosen && <p className={s.note}>{text}</p>}
      </div>
      {effect && (
        <div className={s.after}>
          <h4>Wie ist es jetzt?</h4>
          <Segmented
            label="Wie ist es jetzt?"
            options={EFFECTS}
            value={chosen}
            onChange={(next) => {
              effect.current = next
              setChosen(next)
            }}
          />
          <p className={s.note} role="status">{chosen && REPLIES[chosen]}</p>
          {chosen === 'heavier' && (
            <Group>
              <Row icon={instead.icon} title={instead.title} detail={instead.detail} onClick={() => replaceModal(instead.route)} />
              <Row icon="sprout" title="Was mir guttut" detail="Deine Liste für schwere Tage" onClick={() => replaceModal({ name: 'helps' })} />
            </Group>
          )}
        </div>
      )}
      <Button wide onClick={() => closeModal()}>Fertig</Button>
    </motion.div>
  )
}

/** Klang im Hintergrund einer Übung. Endet mit ihr, wenn er hier gestartet wurde. */
export function BackgroundSound() {
  const { kind } = useSound()
  const mine = useRef(false)
  useEffect(() => () => {
    if (mine.current) stopSound()
  }, [])
  return (
    <Field label="Klang dazu">
      <ChipRow<NoiseKind | null>
        wrap
        label="Klang dazu"
        value={kind}
        options={[{ value: null, label: 'Ohne' }, ...SOUNDS.map((x) => ({ value: x.id, label: x.name }))]}
        onChange={(next) => {
          mine.current = next !== null
          if (next) startSound(next, null)
          else stopSound()
        }}
      />
    </Field>
  )
}
