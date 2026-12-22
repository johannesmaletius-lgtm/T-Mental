import { useRef, useState } from 'react'
import { Icon } from '../../design/icons'
import type { ModalItem } from '../../nav/nav'
import { tick } from '../../ui/controls'
import { useStopwatch } from '../../ui/hooks'
import { Sheet } from '../../ui/Sheet'
import { Steps } from '../../ui/Steps'
import s from './practice.module.css'
import { Finished, useSessionLog } from './shared'

const SENSES = [
  { count: 5, title: '5 Dinge, die du siehst', hint: 'Schau dich um. Tippe für jedes Ding einmal.' },
  { count: 4, title: '4 Dinge, die du spürst', hint: 'Den Stuhl, den Stoff deiner Kleidung, die Luft auf der Haut.' },
  { count: 3, title: '3 Dinge, die du hörst', hint: 'Nahe und ferne Geräusche.' },
  { count: 2, title: '2 Dinge, die du riechst', hint: 'Oder zwei Gerüche, die du magst.' },
  { count: 1, title: '1 Ding, das du schmeckst', hint: 'Oder ein tiefer, ruhiger Atemzug.' },
]

function Exercise() {
  const [found, setFound] = useState<number[]>(SENSES.map(() => 0))
  const [done, setDone] = useState(false)
  const seconds = useRef(0)
  const effect = useSessionLog('grounding', '54321', seconds)
  useStopwatch(!done, (t) => {
    seconds.current = t
  })
  if (done) return <Finished text="Du bist hier. Genau jetzt." effect={effect} instead={{ icon: 'headphones', title: 'Nur hören', detail: 'Ohne Atemübung, mit offenen Augen', route: { name: 'audio', id: 'hear' } }} />
  return (
    <Steps
      finish="Fertig"
      onFinish={() => setDone(true)}
      steps={SENSES.map((sense, i) => ({
        id: String(sense.count),
        title: sense.title,
        hint: sense.hint,
        filled: found[i] >= sense.count,
        content: (
          <div className={s.dots}>
            {Array.from({ length: sense.count }, (_, n) => (
              <button
                key={n}
                type="button"
                aria-label={`${n + 1} von ${sense.count}`}
                aria-pressed={n < found[i]}
                onClick={() => {
                  tick()
                  setFound(found.map((f, j) => (j === i ? (n < f ? n : n + 1) : f)))
                }}
              >
                {n < found[i] && <Icon name="check" />}
              </button>
            ))}
          </div>
        ),
      }))}
    />
  )
}

export function GroundingSheet({ item }: { item: ModalItem }) {
  return (
    <Sheet item={item} size="full" scene="grounding" hero="m" title="5-4-3-2-1">
      <Exercise />
    </Sheet>
  )
}
