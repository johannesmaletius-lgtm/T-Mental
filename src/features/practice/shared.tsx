import { motion } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import { startSound, stopSound, useSound } from '../../audio/soundscape'
import type { NoiseKind } from '../../audio/noise'
import { SOUNDS } from '../../content/sounds'
import { logSession } from '../../data/sessions'
import type { SessionKind } from '../../data/types'
import { Icon } from '../../design/icons'
import { motionTokens } from '../../design/motion'
import { closeModal } from '../../nav/nav'
import { Button, ChipRow, Field } from '../../ui/controls'
import { useSheetScene } from '../../ui/Sheet'
import s from './practice.module.css'

/** Trägt die Übung beim Verlassen ein. */
export function useSessionLog(kind: SessionKind, ref: string, seconds: RefObject<number>) {
  useEffect(() => () => void logSession(kind, ref, seconds.current).catch(() => {}), [kind, ref, seconds])
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button type="button" className={s.big} aria-label={playing ? 'Pause' : 'Start'} onClick={onClick}>
      <Icon name={playing ? 'pause' : 'play'} size={30} />
    </button>
  )
}

export function Finished({ text = 'Nimm dir einen Moment, bevor es weitergeht.' }: { text?: string }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useSheetScene('done')
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <motion.div className={s.player} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={motionTokens.step}>
      <div className={`${s.middle} ${s.low}`}>
        <h3 ref={heading} tabIndex={-1} className={s.phase}>Geschafft.</h3>
        <p className={s.note}>{text}</p>
      </div>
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
