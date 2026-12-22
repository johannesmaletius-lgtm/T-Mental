import { useEffect, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '../design/motion'
import { pop, SCROLL_TOP, type Tab } from '../nav/nav'
import { IconButton } from './controls'
import s from './Screen.module.css'

interface ScreenProps {
  title: string
  subtitle?: ReactNode
  /** Hauptseite eines Bereichs. Ohne Angabe erscheint ein Zurück-Knopf. */
  tab?: Tab
  actions?: ReactNode
  children: ReactNode
}

/** Seite mit großer Überschrift, die beim Scrollen in die Leiste wandert. */
export function Screen({ title, subtitle, tab, actions, children }: ScreenProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setScrolled(!e.isIntersecting), { root: scroller.current, rootMargin: '-56px 0px 0px' })
    observer.observe(heading.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!tab) {
      // Neue Seite: Screenreader sollen hier weiterlesen.
      heading.current!.focus({ preventScroll: true })
      return
    }
    const toTop = (e: Event) =>
      (e as CustomEvent).detail === tab && scroller.current!.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    window.addEventListener(SCROLL_TOP, toTop)
    return () => window.removeEventListener(SCROLL_TOP, toTop)
  }, [tab])

  return (
    <div className={s.screen} data-scrolled={scrolled || undefined}>
      <header className={s.bar}>
        <div className={s.start}>{!tab && <IconButton icon="back" label="Zurück" onClick={pop} />}</div>
        <div className={s.small} aria-hidden="true">{title}</div>
        <div className={s.end}>{actions}</div>
      </header>
      <div ref={scroller} className={s.scroller}>
        <main className={s.content}>
          <div className={s.titleBlock}>
            <h1 ref={heading} tabIndex={-1} className={s.title}>{title}</h1>
            {subtitle && <p className={s.subtitle}>{subtitle}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
