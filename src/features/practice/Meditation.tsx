import { useEffect, useRef, useState } from 'react'
import { chime, primeChimes, stopChime } from '../../audio/chime'
import { formatClock } from '../../lib/dates'
import type { ModalItem } from '../../nav/nav'
import { Button, Field, Segmented } from '../../ui/controls'
import { useStopwatch, useWakeLock } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import s from './practice.module.css'
import { BackgroundSound, Finished, PlayButton, useSessionLog } from './shared'

const MINUTES = [3, 5, 10, 15, 20].map((m) => ({ value: m, label: String(m) }))

function Timer() {
  const [minutes, setMinutes] = useState(5)
  const [phase, setPhase] = useState<'setup' | 'running' | 'paused' | 'done'>('setup')
  const [left, setLeft] = useState(0)
  const seconds = useRef(0)
  const over = useRef(false)
  useSessionLog('meditation', 'silence', seconds)
  useWakeLock(phase === 'running')
  useEffect(() => stopChime, [])

  useStopwatch(phase === 'running', (t) => {
    const total = minutes * 60
    seconds.current = Math.min(t, total)
    setLeft(Math.ceil(total - t))
    if (t >= total && !over.current) {
      over.current = true
      chime('bell')
      setPhase('done')
    }
  })

  if (phase === 'done') return <Finished />
  return (
    <div className={s.player}>
      {phase === 'setup' ? (
        <>
          <div className={`${s.middle} ${s.low}`}>
            <p className={s.phase}>Einfach nur sitzen.</p>
            <p className={s.note}>Ein Gong am Anfang, einer am Ende.</p>
          </div>
          <div className={s.setup}>
            <Field label="Minuten">
              <Segmented accent label="Minuten" options={MINUTES} value={minutes} onChange={setMinutes} />
            </Field>
            <BackgroundSound />
          </div>
          <Button
            wide
            onClick={() => {
              primeChimes()
              chime('bell')
              setLeft(minutes * 60)
              setPhase('running')
            }}
          >
            Beginnen
          </Button>
        </>
      ) : (
        <>
          <div className={`${s.middle} ${s.low}`}>
            <p className={s.time} role="timer">{formatClock(left)}</p>
          </div>
          <div className={s.setup}>
            <BackgroundSound />
          </div>
          <PlayButton playing={phase === 'running'} onClick={() => setPhase(phase === 'running' ? 'paused' : 'running')} />
          <Button variant="plain" onClick={() => setPhase('done')}>Früher beenden</Button>
        </>
      )}
    </div>
  )
}

export function MeditationSheet({ item }: { item: ModalItem }) {
  return (
    <Sheet item={item} size="full" scene="silence" title="Stille">
      <Timer />
    </Sheet>
  )
}
