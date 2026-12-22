import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { moodLabel } from '../../content/feelings'
import type { Level } from '../../data/types'
import { MoodGlyph } from '../../design/MoodGlyph'
import type { Range, SeriesPoint } from '../../lib/series'
import { tick } from '../../ui/controls'
import s from './history.module.css'

const HEIGHT = 170
const PAD = { top: 10, right: 8, bottom: 24, left: 58 }
const PER: Record<Range, string> = { month: 'Tag für Tag', quarter: 'Schnitt pro Woche', year: 'Schnitt pro Monat' }

/** Stimmungskurve. Finger oder Maus wählt den nächsten Punkt, der Wert steht darüber. */
export function MoodChart({ points, range }: { points: SeriesPoint[]; range: Range }) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const [picked, setPicked] = useState<number | null>(null)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])

  const x = (i: number) => PAD.left + (i / (points.length - 1)) * (width - PAD.left - PAD.right)
  const y = (v: number) => PAD.top + ((5 - v) / 4) * (HEIGHT - PAD.top - PAD.bottom)
  const filled = points.flatMap((p, i) => (p.value === null ? [] : [{ i, value: p.value, label: p.label }]))
  const path = filled.map((p, n) => `${n ? 'L' : 'M'}${x(p.i).toFixed(1)} ${y(p.value).toFixed(1)}`).join('')
  const active = filled.find((p) => p.i === picked)
  const shown = active ?? filled.at(-1)

  function pick(i: number | null) {
    if (i !== picked && i !== null) tick()
    setPicked(i)
  }
  function onPointer(e: PointerEvent<SVGSVGElement>) {
    if (!filled.length) return
    const at = e.clientX - e.currentTarget.getBoundingClientRect().left
    pick(filled.reduce((a, b) => (Math.abs(x(b.i) - at) < Math.abs(x(a.i) - at) ? b : a)).i)
  }
  function onKey(e: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step || !filled.length) return
    e.preventDefault()
    const now = active ? filled.indexOf(active) : filled.length - 1
    pick(filled[Math.max(0, Math.min(filled.length - 1, now + step))].i)
  }

  return (
    <div ref={box} className={s.chart}>
      <div className={s.readout} aria-live="polite">
        <p>
          <strong>{shown ? moodLabel(shown.value) : 'Noch keine Stimmung'}</strong>
          <span>{shown ? shown.label : PER[range]}</span>
        </p>
        {shown && <i><MoodGlyph level={Math.round(shown.value) as Level} size={24} line /></i>}
      </div>
      <svg
        className={s.plot}
        width={width}
        height={HEIGHT}
        role="img"
        tabIndex={0}
        aria-label={`Stimmungskurve, ${PER[range]}. ${filled.length} Werte. Mit den Pfeiltasten durchgehen.`}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerLeave={() => setPicked(null)}
        onPointerCancel={() => setPicked(null)}
        onKeyDown={onKey}
        onBlur={() => setPicked(null)}
      >
        {[5, 3, 1].map((v) => (
          <g key={v}>
            <line className={s.grid} x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} />
            <text className={s.axis} x={0} y={y(v) + 4}>{moodLabel(v)}</text>
          </g>
        ))}
        <text className={s.axis} x={PAD.left} y={HEIGHT - 4}>{points[0].label.split(' bis ')[0]}</text>
        <text className={s.axis} x={width - PAD.right} y={HEIGHT - 4} textAnchor="end">{range === 'month' ? 'Heute' : range === 'quarter' ? 'Diese Woche' : 'Dieser Monat'}</text>
        {active && <line className={s.cursor} x1={x(active.i)} x2={x(active.i)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />}
        <path className={s.line} d={path} />
        {filled.map((p) => (filled.length <= 13 || p === shown) && <circle key={p.i} className={s.dot} cx={x(p.i)} cy={y(p.value)} r={p === active ? 6 : 4.5} />)}
      </svg>
    </div>
  )
}
