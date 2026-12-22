import { useEffect, useRef, useState } from 'react'
import { chime, primeChimes, stopChime } from '../../audio/chime'
import { formatClock } from '../../lib/dates'
import type { ModalItem } from '../../nav/nav'
import { Button, ChipRow, Field, Segmented } from '../../ui/controls'
import { useStopwatch, useWakeLock } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import s from './practice.module.css'
import { BackgroundSound, Finished, PlayButton, useSessionLog } from './shared'

const MINUTES = [3, 5, 10, 15, 20].map((m) => ({ value: m, label: String(m) }))

type Anchor = 'breath' | 'sounds' | 'hands' | 'open'
/** Der Atem ist nicht für alle ein ruhiger Ort. Deshalb lässt sich wählen, wo die Aufmerksamkeit bleibt. */
const ANCHORS: { value: Anchor; label: string; text: string }[] = [
  { value: 'breath', label: 'Atem', text: 'Spür, wie der Atem kommt und geht.' },
  { value: 'sounds', label: 'Geräusche', text: 'Hör auf das, was gerade da ist. Nah und fern.' },
  { value: 'hands', label: 'Hände', text: 'Spür deine Hände. Ihre Wärme, ihr Gewicht.' },
  { value: 'open', label: 'Offen', text: 'Lass kommen und gehen, was gerade da ist.' },
]

function Timer() {
  const [minutes, setMinutes] = useState(5)
  const [anchor, setAnchor] = useState<Anchor>('breath')
  const [early, setEarly] = useState(false)
  const [phase, setPhase] = useState<'setup' | 'running' | 'paused' | 'done'>('setup')
  const [left, setLeft] = useState(0)
  const seconds = useRef(0)
  const over = useRef(false)
  const effect = useSessionLog('meditation', 'silence', seconds)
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

  if (phase === 'done') return <Finished title={early ? 'Genug für jetzt.' : undefined} text={early ? 'Aufhören, wenn es reicht, ist genau richtig.' : undefined} effect={effect} />
  return (
    <div className={s.player}>
      {phase === 'setup' ? (
        <>
          <div className={`${s.middle} ${s.low} ${s.tight}`}>
            <p className={s.phase}>Einfach nur sitzen.</p>
            <p className={s.note}>Gong am Anfang und am Ende. Augen offen oder zu.</p>
          </div>
          <div className={s.setup}>
            <Field label="Minuten">
              <Segmented warm label="Minuten" options={MINUTES} value={minutes} onChange={setMinutes} />
            </Field>
            <Field label="Worauf magst du achten?">
              <ChipRow<Anchor> label="Worauf magst du achten?" options={ANCHORS} value={anchor} onChange={setAnchor} />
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
            <p className={s.note}>{ANCHORS.find((a) => a.value === anchor)!.text}</p>
          </div>
          <div className={s.setup}>
            <BackgroundSound />
          </div>
          <PlayButton playing={phase === 'running'} onClick={() => setPhase(phase === 'running' ? 'paused' : 'running')} />
          <Button variant="plain" onClick={() => { setEarly(true); setPhase('done') }}>Früher beenden</Button>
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
