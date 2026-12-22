import { motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { chime, primeChimes, stopChime } from '../../audio/chime'
import { breathingById } from '../../content/breathing'
import { prefersReducedMotion } from '../../design/motion'
import { art } from '../../design/scenes'
import { phaseAt, roundSeconds, type BreathPattern } from '../../lib/breathing'
import type { ModalItem } from '../../nav/nav'
import { Stepper, tick } from '../../ui/controls'
import { useStopwatch, useWakeLock } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import s from './practice.module.css'
import { Finished, PlayButton, useSessionLog } from './shared'

const orb = art('orb')

/** `children` stehen unter der Übung und verschwinden, wenn sie zu Ende ist. */
export function BreathPlayer({ pattern, autoStart = false, children }: { pattern: BreathPattern; autoStart?: boolean; children?: ReactNode }) {
  const [rounds, setRounds] = useState(pattern.rounds)
  const [started, setStarted] = useState(autoStart)
  const [running, setRunning] = useState(autoStart)
  const [view, setView] = useState(() => phaseAt(pattern, 0))
  const fullness = useMotionValue(0)
  const still = useRef(prefersReducedMotion()).current
  // Weich anlaufen und auslaufen, wie ein echter Atemzug
  const eased = useTransform(fullness, (f) => 0.5 - 0.5 * Math.cos(Math.PI * f))
  const scale = useTransform(eased, (e) => (still ? 0.8 : 0.42 + 0.58 * e))
  const opacity = useTransform(eased, (e) => (still ? 0.35 + 0.65 * e : 1))
  const seconds = useRef(0)
  const lastPhase = useRef(-1)
  const holds = pattern.phases.some((p) => p.type === 'hold')

  useWakeLock(running && !view.done)
  const effect = useSessionLog('breath', pattern.id, seconds)
  useEffect(() => stopChime, [])

  useStopwatch(running && !view.done, (t) => {
    const now = phaseAt(pattern, t, rounds)
    seconds.current = t
    fullness.set(now.fullness)
    const phaseId = now.done ? Infinity : now.round * 10 + now.index
    if (phaseId !== lastPhase.current) {
      lastPhase.current = phaseId
      if (now.done) chime('bell')
      else if (now.phase.type === 'in' || now.phase.type === 'out') chime(now.phase.type)
      tick()
    }
    setView((old) => (old.index === now.index && old.round === now.round && old.remaining === now.remaining && old.done === now.done ? old : now))
  })

  if (view.done) return <Finished effect={effect} />
  return (
    <>
      <div className={s.player}>
        <div className={`${s.middle} ${s.breathing}`}>
          <div className={s.circle}>
            <motion.div className={s.ripples} style={{ scale }} />
            <motion.div className={s.orb} style={{ scale, opacity, backgroundImage: orb && `url(${orb})` }} />
            {started && <span className={s.count} aria-hidden="true">{view.remaining}</span>}
          </div>
          <p className={s.phase} role="status">{started ? (running ? view.phase.label : 'Pause') : 'Bereit?'}</p>
        </div>
        {!started ? (
          <Stepper label="Runden" value={rounds} text={`${rounds} Runden`} step={1} min={3} max={30} onChange={setRounds} />
        ) : (
          <p className={s.note}>Runde {view.round + 1} von {rounds}</p>
        )}
        {!started && (
          <p className={s.note}>
            etwa {Math.max(1, Math.round((roundSeconds(pattern) * rounds) / 60))} Minuten
            <br />
            {holds && 'Halte nur so lang, wie es angenehm ist. '}Wird dir schwindlig, atme normal weiter.
          </p>
        )}
        <PlayButton
          playing={running}
          onClick={() => {
            primeChimes()
            setStarted(true)
            setRunning(!running)
          }}
        />
      </div>
      {children}
    </>
  )
}

export function BreathSheet({ item, id }: { item: ModalItem; id: string }) {
  const pattern = breathingById(id)
  return (
    <Sheet item={item} size="full" scene="breath" title={pattern.name}>
      <BreathPlayer pattern={pattern} />
    </Sheet>
  )
}
