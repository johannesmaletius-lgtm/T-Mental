import { motion, useScroll, useTransform } from 'motion/react'
import { useState, type RefObject } from 'react'
import type { Tab } from '../nav/nav'
import { BloomFilm, LoopFilm } from './Film'
import { prefersReducedMotion } from './motion'
import s from './Scene.module.css'
import { sceneArt, sceneFilm, type SceneId } from './scenes'

interface SceneProps {
  id: SceneId
  scroller: RefObject<HTMLElement | null>
  /** Freier Raum über der Überschrift. Dort, wo sie beginnt, löst sich das Bild im Dunkel auf. */
  hero?: 's' | 'm' | 'l'
  /** Nur Hauptseiten bewegen sich. */
  tab?: Tab
}

/** Bild hinter einer Seite. Treibt langsam, wandert beim Scrollen mit und tritt dann zurück. */
export function Scene({ id, scroller, hero, tab }: SceneProps) {
  const { back, front } = sceneArt(id)
  const [failed, setFailed] = useState(false)
  const film = tab && !failed && !prefersReducedMotion() ? sceneFilm(id) : undefined
  const Film = film?.loop ? LoopFilm : BloomFilm
  const { scrollY } = useScroll({ container: scroller })
  const depth = prefersReducedMotion() ? 0 : 1
  const y = useTransform(scrollY, (v) => v * -0.35 * depth)
  const frontY = useTransform(scrollY, (v) => v * -0.6 * depth)
  const opacity = useTransform(scrollY, [0, 280], [1, 0.22])
  return (
    <motion.div className={s.scene} data-hero={hero} style={{ opacity }} aria-hidden="true">
      {back && (
        <motion.div style={{ y }}>
          <div className={s.picture} data-film={film && (film.loop ? 'loop' : 'bloom')}>
            {film && tab ? <Film key={id} film={film} still={back} tab={tab} scrollY={scrollY} onFail={() => setFailed(true)} /> : <img src={back} alt="" draggable={false} />}
          </div>
        </motion.div>
      )}
      {front && <motion.div className={s.front} style={{ y: frontY }}><div className={s.picture}><img src={front} alt="" draggable={false} /></div></motion.div>}
    </motion.div>
  )
}
