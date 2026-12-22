import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motionTokens } from '../design/motion'
import { Button } from './controls'
import { SheetFooter } from './Sheet'
import s from './Steps.module.css'

export interface Step {
  id: string
  title: string
  hint?: string
  content: ReactNode
  /** Schon etwas eingetragen? Sonst heißt der Knopf „Überspringen“. */
  filled: boolean
}

/** Führt mit einer Frage nach der anderen durch einen Ablauf. */
export function Steps({ steps, finish, onFinish }: { steps: Step[]; finish: string; onFinish: () => void }) {
  const [[index, direction], setPosition] = useState([0, 1])
  const step = steps[index]
  const last = index === steps.length - 1
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true })
    moved.current = true
  }, [index])

  return (
    <div className={s.steps}>
      <div className={s.progress} role="progressbar" aria-label="Fortschritt" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1}>
        {steps.map((x, i) => (
          <i key={x.id} data-done={i <= index || undefined} />
        ))}
      </div>
      <div className={s.stage}>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.section
            key={step.id}
            className={s.step}
            custom={direction}
            variants={{ in: (d: number) => ({ x: d * 60, opacity: 0 }), at: { x: 0, opacity: 1 }, out: (d: number) => ({ x: d * -60, opacity: 0, transition: motionTokens.fade }) }}
            initial="in"
            animate="at"
            exit="out"
            transition={motionTokens.step}
          >
            <h3 ref={heading} tabIndex={-1}>{step.title}</h3>
            {step.hint && <p>{step.hint}</p>}
            {step.content}
          </motion.section>
        </AnimatePresence>
      </div>
      <SheetFooter>
        <div className={s.foot}>
          {index > 0 && <Button variant="secondary" onClick={() => setPosition([index - 1, -1])}>Zurück</Button>}
          <Button variant={step.filled || last ? 'primary' : 'secondary'} onClick={() => (last ? onFinish() : setPosition([index + 1, 1]))}>
            {last ? finish : step.filled ? 'Weiter' : 'Überspringen'}
          </Button>
        </div>
      </SheetFooter>
    </div>
  )
}
