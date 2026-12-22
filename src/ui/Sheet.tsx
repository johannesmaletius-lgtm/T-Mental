import { motion, useMotionValue, useTransform } from 'motion/react'
import { createContext, use, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motionTokens, springTo } from '../design/motion'
import { Scene } from '../design/Scene'
import type { SceneId } from '../design/scenes'
import { closeModal, dropModal, reportSheet, type ModalItem } from '../nav/nav'
import { IconButton } from './controls'
import s from './Sheet.module.css'

interface SheetProps {
  item: ModalItem
  title: string
  /** `auto` so hoch wie der Inhalt, `large` fast ganz oben, `full` Vollbild */
  size?: 'auto' | 'large' | 'full'
  /** Titel sichtbar anzeigen oder nur vorlesen */
  hideTitle?: boolean
  scene?: SceneId
  /** Freier Raum für das Bild über dem Inhalt. Klappt beim Tippen ein. */
  hero?: 's' | 'm' | 'l'
  start?: ReactNode
  end?: ReactNode
  children: ReactNode
}

const SceneSwitch = createContext<(id: SceneId | null) => void>(() => {})

/** Tauscht das Bild der Karte aus, solange die aufrufende Ansicht zu sehen ist. */
export function useSheetScene(id: SceneId) {
  const change = use(SceneSwitch)
  useEffect(() => {
    change(id)
    return () => change(null)
  }, [change, id])
}

const FooterSlot = createContext<HTMLElement | null>(null)

/** Bleibt am unteren Rand der Karte stehen, während der Inhalt scrollt. */
export function SheetFooter({ children }: { children: ReactNode }) {
  const slot = use(FooterSlot)
  return slot && createPortal(children, slot)
}

/** Karte von unten. Lässt sich am Kopf und, wenn der Inhalt oben steht, überall nach unten ziehen. */
export function Sheet({ item, title, size = 'large', hideTitle, scene, hero, start, end, children }: SheetProps) {
  const root = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [footer, setFooter] = useState<HTMLElement | null>(null)
  const [changed, setChanged] = useState<SceneId | null>(null)
  const shownScene = changed ?? scene
  const y = useMotionValue(10_000)
  const height = useRef(1)
  const openness = useTransform(() => Math.max(0, Math.min(1, 1 - y.get() / height.current)))
  const exitVelocity = useRef(0)
  const drag = useRef<{ from: number; base: number; lastY: number; lastT: number; v: number } | null>(null)
  const returnFocus = useRef<Element | null>(null)

  // Die App dahinter weicht nur vor großen Karten zurück.
  useEffect(() => {
    if (size === 'auto') return
    return openness.on('change', (v) => reportSheet(item.key, v))
  }, [size, openness, item.key])

  useLayoutEffect(() => {
    returnFocus.current = document.activeElement
    height.current = sheet.current!.offsetHeight
    y.set(height.current)
    void springTo(y, 0, motionTokens.sheet)
    sheet.current!.focus({ preventScroll: true })
    return () => {
      reportSheet(item.key, null)
      if (returnFocus.current instanceof HTMLElement && returnFocus.current.isConnected) returnFocus.current.focus({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!item.leaving) return
    height.current = sheet.current!.offsetHeight
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    void springTo(y, height.current + 40, motionTokens.sheet, exitVelocity.current).then(() => dropModal(item.key))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.leaving])

  function begin(clientY: number, t: number) {
    height.current = sheet.current!.offsetHeight
    y.stop()
    drag.current = { from: clientY, base: y.get(), lastY: clientY, lastT: t, v: 0 }
  }
  function move(clientY: number, t: number) {
    const d = drag.current
    if (!d) return
    const raw = d.base + clientY - d.from
    // Nach oben gibt die Karte nur ein wenig nach.
    y.set(raw >= 0 ? raw : -12 * (1 - Math.exp(raw / 60)))
    const dt = Math.max(1, t - d.lastT)
    d.v = 0.7 * ((clientY - d.lastY) / dt) + 0.3 * d.v
    d.lastY = clientY
    d.lastT = t
  }
  function finish() {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.v > 0.5 || (y.get() > height.current * 0.35 && d.v > -0.2)) {
      exitVelocity.current = d.v * 1000
      closeModal(item.key)
    } else void springTo(y, 0, motionTokens.sheet, d.v * 1000)
  }

  const headHandlers = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (item.leaving || (e.target as Element).closest('button')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      begin(e.clientY, e.timeStamp)
    },
    onPointerMove: (e: PointerEvent) => move(e.clientY, e.timeStamp),
    onPointerUp: finish,
    onPointerCancel: finish,
  }

  // Im Inhalt: erst scrollen, ganz oben dann ziehen. Braucht echte Touch-Ereignisse,
  // weil nur sie das Scrollen des Browsers noch verhindern können.
  const latest = useRef({ begin, move, finish })
  latest.current = { begin, move, finish }
  useEffect(() => {
    const el = body.current!
    let start: { x: number; y: number } | null = null
    const onStart = (e: TouchEvent) => {
      const scroller = (e.target as Element).closest('[data-scroll-x]')
      start = e.touches.length === 1 && !scroller ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
    }
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (drag.current) {
        if (e.cancelable) e.preventDefault()
        return latest.current.move(t.clientY, e.timeStamp)
      }
      if (!start) return
      const dy = t.clientY - start.y
      if (Math.abs(dy) < 4 && Math.abs(t.clientX - start.x) < 4) return
      const selecting = !(getSelection()?.isCollapsed ?? true)
      if (dy > Math.abs(t.clientX - start.x) && el.scrollTop <= 0 && !selecting && e.cancelable) {
        e.preventDefault()
        latest.current.begin(t.clientY, e.timeStamp)
      } else start = null
    }
    const onEnd = () => {
      start = null
      latest.current.finish()
    }
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', onEnd)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  function keepFocusInside(e: React.KeyboardEvent) {
    if (e.key !== 'Tab') return
    const nodes = [...sheet.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, [tabindex="0"]')]
    const first = nodes[0]
    const last = nodes.at(-1)
    if (!first || !last) return
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div ref={root} className={s.root} inert={item.leaving} data-modal={item.route.name}>
      <motion.div className={s.scrim} style={{ opacity: openness }} onClick={() => closeModal(item.key)} />
      <motion.div
        ref={sheet}
        className={`${s.sheet} ${s[size]}`}
        style={{ y }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onKeyDown={keepFocusInside}
      >
        {shownScene && <Scene key={shownScene} id={shownScene} scroller={body} hero={changed ? undefined : hero} />}
        <div className={s.head} {...headHandlers}>
          <div className={s.grabber} />
          <div className={s.bar}>
            <div className={s.start}>{start}</div>
            <h2 className={hideTitle ? 'sr-only' : undefined}>{title}</h2>
            <div className={s.end}>{end ?? <IconButton icon="close" label="Schließen" onClick={() => closeModal(item.key)} />}</div>
          </div>
        </div>
        <div ref={body} className={s.body}>
          {hero && <div className={s.hero} data-hero={hero} />}
          <SceneSwitch value={setChanged}>
            <FooterSlot value={footer}>{children}</FooterSlot>
          </SceneSwitch>
        </div>
        <div ref={setFooter} className={s.footer} />
      </motion.div>
    </div>
  )
}
