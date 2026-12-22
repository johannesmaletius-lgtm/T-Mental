import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Brand } from '../design/Brand'
import { prefersReducedMotion } from '../design/motion'
import { Scene } from '../design/Scene'
import type { SceneId } from '../design/scenes'
import { pop, SCROLL_TOP, type Tab } from '../nav/nav'
import { IconButton } from './controls'
import s from './Screen.module.css'

interface ScreenProps {
  /** Kurzer Name, steht beim Scrollen in der Leiste */
  title: string
  /** Große Überschrift, falls sie anders lautet als der Name */
  headline?: string
  subtitle?: ReactNode
  scene: SceneId
  /** Wie viel freier Raum dem Bild über der Überschrift bleibt */
  hero?: 's' | 'm' | 'l'
  /** Hauptseite eines Bereichs. Ohne Angabe erscheint ein Zurück-Knopf. */
  tab?: Tab
  actions?: ReactNode
  children: ReactNode
}

/** Seite mit großer Überschrift, die beim Scrollen in die Leiste wandert. */
export function Screen({ title, headline = title, subtitle, scene, hero = 'm', tab, actions, children }: ScreenProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  /** Wo die große Überschrift gerade ist. Unterwegs macht ihr das Zeichen oben Platz. */
  const [position, setPosition] = useState<'here' | 'passing' | 'gone'>('here')

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setPosition(!e.isIntersecting ? 'gone' : e.intersectionRatio < 1 ? 'passing' : 'here'), { root: scroller.current, rootMargin: '-56px 0px 0px', threshold: [0, 1] })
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
    <div className={s.screen} data-title={position}>
      <Scene id={scene} scroller={scroller} hero={hero} tab={tab} />
      <header className={s.bar}>
        <div className={s.start}>{tab ? <div className={s.brand}><Brand /></div> : <IconButton icon="back" label="Zurück" onClick={pop} />}</div>
        <div className={s.small} aria-hidden="true">{title}</div>
        <div className={s.end}>{actions}</div>
      </header>
      <div ref={scroller} className={s.scroller}>
        <main className={s.content} data-hero={hero}>
          <div className={s.titleBlock}>
            <h1 ref={heading} tabIndex={-1} className={s.title}>{headline}</h1>
            {subtitle && <p className={s.subtitle}>{subtitle}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
