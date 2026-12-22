import { motion, motionValue, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { motionTokens, PUSH_PARALLAX, springTo } from '../design/motion'
import { dropPage, pop, type Route, type StackItem, type Tab } from '../nav/nav'
import s from './NavStack.module.css'

const EDGE = 32
const settled = motionValue(1)
const nothingAbove = motionValue(0)

interface LayerProps {
  /** 0 = rechts außerhalb, 1 = an seinem Platz */
  progress: MotionValue<number>
  /** Dasselbe für die Seite darüber */
  above: MotionValue<number>
  covered: boolean
  item?: StackItem
  onGone?: () => void
  children: ReactNode
}

function Layer({ progress, above, covered, item, onGone, children }: LayerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useTransform(() => `${(1 - progress.get()) * 100 - PUSH_PARALLAX * above.get()}%`)
  const shade = useTransform(() => above.get() * 0.12)
  const swipe = useRef<{ x: number; y: number; id: number; active: boolean; lastX: number; lastT: number; v: number } | null>(null)
  const exitVelocity = useRef(0)

  const leaving = item?.leaving ?? false
  useEffect(() => {
    if (!item) return
    if (!leaving) void springTo(progress, 1, motionTokens.push)
    else void springTo(progress, 0, motionTokens.push, exitVelocity.current).then(onGone)
    // Nur beim Öffnen und Schließen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  const swipeHandlers = item && !leaving && !covered && {
    onPointerDown(e: PointerEvent) {
      const left = ref.current!.getBoundingClientRect().left
      if (e.pointerType === 'mouse' || e.clientX - left > EDGE) return
      swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId, active: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
    },
    onPointerMove(e: PointerEvent) {
      const g = swipe.current
      if (!g || g.id !== e.pointerId) return
      const dx = e.clientX - g.x
      if (!g.active) {
        if (Math.abs(e.clientY - g.y) > 10 || dx < -10) swipe.current = null
        else if (dx > 6) {
          g.active = true
          ref.current!.setPointerCapture(e.pointerId)
        }
        return
      }
      const dt = Math.max(1, e.timeStamp - g.lastT)
      g.v = 0.7 * ((e.clientX - g.lastX) / dt) + 0.3 * g.v
      g.lastX = e.clientX
      g.lastT = e.timeStamp
      progress.stop()
      progress.set(1 - Math.max(0, dx) / ref.current!.offsetWidth)
    },
    onPointerUp: endSwipe,
    onPointerCancel: endSwipe,
  }
  function endSwipe() {
    const g = swipe.current
    swipe.current = null
    if (!g?.active) return
    const width = ref.current!.offsetWidth
    const velocity = (-g.v * 1000) / width
    if (g.v > 0.35 || (progress.get() < 0.6 && g.v > -0.2)) {
      exitVelocity.current = velocity
      pop()
    } else void springTo(progress, 1, motionTokens.push, velocity)
  }

  return (
    <motion.div ref={ref} className={s.layer} style={{ x }} inert={covered || leaving} {...swipeHandlers}>
      {children}
      <motion.div className={s.shade} style={{ opacity: shade }} />
    </motion.div>
  )
}

export function NavStack({ tab, items, root, render }: { tab: Tab; items: StackItem[]; root: ReactNode; render: (route: Route) => ReactNode }) {
  const values = useRef(new Map<number, MotionValue<number>>())
  const progressOf = (key: number) => {
    if (!values.current.has(key)) values.current.set(key, motionValue(0))
    return values.current.get(key)!
  }
  const isCovered = (index: number) => items.slice(index).some((i) => !i.leaving)

  return (
    <div className={s.stack}>
      <Layer progress={settled} above={items[0] ? progressOf(items[0].key) : nothingAbove} covered={isCovered(0)}>
        {root}
      </Layer>
      {items.map((item, i) => (
        <Layer
          key={item.key}
          item={item}
          progress={progressOf(item.key)}
          above={items[i + 1] ? progressOf(items[i + 1].key) : nothingAbove}
          covered={isCovered(i + 1)}
          onGone={() => {
            values.current.delete(item.key)
            dropPage(tab, item.key)
          }}
        >
          {render(item.route)}
        </Layer>
      ))}
    </div>
  )
}
